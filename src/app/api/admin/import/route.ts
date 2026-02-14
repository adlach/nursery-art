import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { importQuerySchema } from "@/lib/validations";
import { getPrice, generateSku, PRINT_SIZES, MATERIALS } from "@/config/pricing";
import type { PrintSize, Material } from "@/config/pricing";
import fs from "fs";
import https from "https";
import http from "http";
import path from "path";
import sharp from "sharp";

const ORIGINALS_DIR = path.join(process.cwd(), "public", "images", "originals");
const OPTIMIZED_DIR = path.join(process.cwd(), "public", "images", "optimized");
const ALLOWED_LICENSES = ["cc0", "pdm"];

function fetchJson(url: string): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("https") ? https : http;
    client
      .get(url, { headers: { "User-Agent": "NurseryArt/1.0" } }, (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          fetchJson(res.headers.location).then(resolve).catch(reject);
          return;
        }
        let data = "";
        res.on("data", (chunk: string) => (data += chunk));
        res.on("end", () => {
          try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
        });
      })
      .on("error", reject);
  });
}

function downloadFile(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const client = url.startsWith("https") ? https : http;
    client
      .get(url, { headers: { "User-Agent": "NurseryArt/1.0" } }, (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          file.close();
          fs.unlinkSync(dest);
          downloadFile(res.headers.location, dest).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          file.close();
          fs.unlinkSync(dest);
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        res.pipe(file);
        file.on("finish", () => { file.close(); resolve(); });
      })
      .on("error", (err) => { file.close(); if (fs.existsSync(dest)) fs.unlinkSync(dest); reject(err); });
  });
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").substring(0, 80);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = importQuerySchema.parse(body);

    fs.mkdirSync(ORIGINALS_DIR, { recursive: true });
    fs.mkdirSync(OPTIMIZED_DIR, { recursive: true });

    const licenseParam = ALLOWED_LICENSES.join(",");
    const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(parsed.query)}&license=${licenseParam}&page_size=${parsed.count}&mature=false`;

    const response = await fetchJson(url) as { results?: Array<Record<string, unknown>> };
    const results = response.results || [];

    let imported = 0;

    for (const result of results) {
      const title = (result.title as string) || `artwork-${result.id}`;
      const baseSlug = slugify(title);
      let slug = baseSlug;

      const existing = await prisma.artwork.findUnique({ where: { slug } });
      if (existing) continue;

      let counter = 1;
      while (await prisma.artwork.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      const imageUrl = result.url as string;
      if (!imageUrl) continue;

      const ext = path.extname(new URL(imageUrl).pathname) || ".jpg";
      const originalFilename = `${slug}${ext}`;
      const optimizedFilename = `${slug}.webp`;
      const originalPath = path.join(ORIGINALS_DIR, originalFilename);
      const optimizedPath = path.join(OPTIMIZED_DIR, optimizedFilename);

      try {
        await downloadFile(imageUrl, originalPath);
      } catch {
        continue;
      }

      let width = 1200, height = 1200;
      try {
        const image = sharp(originalPath);
        const maxDim = 1200;
        const meta = await image.metadata();
        const w = meta.width || maxDim;
        const h = meta.height || maxDim;
        const resizeOpts: { width?: number; height?: number } = {};
        if (w > h && w > maxDim) resizeOpts.width = maxDim;
        else if (h > maxDim) resizeOpts.height = maxDim;
        await image.resize(resizeOpts.width, resizeOpts.height, { fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toFile(optimizedPath);
        const optMeta = await sharp(optimizedPath).metadata();
        width = optMeta.width || w;
        height = optMeta.height || h;
      } catch {
        if (fs.existsSync(originalPath)) fs.unlinkSync(originalPath);
        continue;
      }

      const ratio = width / height;
      const orientation = ratio > 1.1 ? "landscape" : ratio < 0.9 ? "portrait" : "square";

      const tags = ((result.tags as Array<{ name: string }>) || []).map((t) => t.name.toLowerCase()).slice(0, 10);
      const license = result.license as string;
      let licenseName = "CC0 1.0 Universal";
      if (license === "pdm") licenseName = "Public Domain Mark 1.0";

      const artwork = await prisma.artwork.create({
        data: {
          title,
          slug,
          description: `Beautiful ${orientation} artwork perfect for nursery wall decor.`,
          tags,
          orientation,
          dominantColors: [],
          sourceName: (result.source as string) || "Openverse",
          sourceUrl: (result.foreign_landing_url as string) || `https://openverse.org/image/${result.id}`,
          creatorName: (result.creator as string) || null,
          licenseName,
          licenseUrl: (result.license_url as string) || "https://creativecommons.org/publicdomain/zero/1.0/",
          attributionText: result.creator ? `"${title}" by ${result.creator}, ${licenseName}` : `"${title}", ${licenseName}`,
          originalAssetUrl: imageUrl,
          imageOriginal: `/images/originals/${originalFilename}`,
          imageOptimized: `/images/optimized/${optimizedFilename}`,
          imageWidth: width,
          imageHeight: height,
        },
      });

      const variantData = [];
      for (const size of PRINT_SIZES) {
        for (const material of MATERIALS) {
          variantData.push({
            artworkId: artwork.id,
            size,
            material,
            priceCents: getPrice(size as PrintSize, material as Material),
            sku: generateSku(slug, size as PrintSize, material as Material),
            isActive: true,
          });
        }
      }
      await prisma.variant.createMany({ data: variantData });
      imported++;
    }

    return NextResponse.json({ imported, total: results.length });
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json({ error: "Import failed" }, { status: 500 });
  }
}

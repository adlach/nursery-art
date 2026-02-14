import { PrismaClient } from "@prisma/client";
import fs from "fs";
import https from "https";
import http from "http";
import path from "path";
import sharp from "sharp";
import { getPrice, generateSku, PRINT_SIZES, MATERIALS } from "../src/config/pricing";
import type { PrintSize, Material } from "../src/config/pricing";

const prisma = new PrismaClient();

const ORIGINALS_DIR = path.join(process.cwd(), "public", "images", "originals");
const OPTIMIZED_DIR = path.join(process.cwd(), "public", "images", "optimized");

// Only CC0 and Public Domain Mark licenses
const ALLOWED_LICENSES = ["cc0", "pdm"];

interface OpenverseResult {
  id: string;
  title: string;
  url: string;
  creator: string | null;
  creator_url: string | null;
  license: string;
  license_version: string;
  license_url: string;
  foreign_landing_url: string;
  detail_url: string;
  source: string;
  tags: { name: string }[];
  height: number;
  width: number;
}

interface OpenverseResponse {
  result_count: number;
  results: OpenverseResult[];
}

function fetchJson(url: string): Promise<OpenverseResponse> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("https") ? https : http;
    client
      .get(url, { headers: { "User-Agent": "NurseryArt/1.0 (import script)" } }, (res) => {
        if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          fetchJson(res.headers.location).then(resolve).catch(reject);
          return;
        }
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(new Error(`Failed to parse JSON from ${url}: ${data.substring(0, 200)}`));
          }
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
          reject(new Error(`HTTP ${res.statusCode} downloading ${url}`));
          return;
        }
        res.pipe(file);
        file.on("finish", () => {
          file.close();
          resolve();
        });
      })
      .on("error", (err) => {
        file.close();
        if (fs.existsSync(dest)) fs.unlinkSync(dest);
        reject(err);
      });
  });
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 80);
}

function detectOrientation(width: number, height: number): string {
  const ratio = width / height;
  if (ratio > 1.1) return "landscape";
  if (ratio < 0.9) return "portrait";
  return "square";
}

async function optimizeImage(
  inputPath: string,
  outputPath: string
): Promise<{ width: number; height: number }> {
  const image = sharp(inputPath);
  const metadata = await image.metadata();
  const width = metadata.width || 1200;
  const height = metadata.height || 1200;

  // Resize to max 1200px on longest side, convert to webp
  const maxDim = 1200;
  let resizeOpts: { width?: number; height?: number } = {};
  if (width > height && width > maxDim) {
    resizeOpts = { width: maxDim };
  } else if (height > maxDim) {
    resizeOpts = { height: maxDim };
  }

  await image
    .resize(resizeOpts.width, resizeOpts.height, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 85 })
    .toFile(outputPath);

  // Get final dimensions
  const optimizedMeta = await sharp(outputPath).metadata();
  return {
    width: optimizedMeta.width || width,
    height: optimizedMeta.height || height,
  };
}

async function importFromOpenverse(query: string, count: number = 12): Promise<void> {
  console.log(`\nSearching Openverse for "${query}" (CC0/PD only, up to ${count} results)...`);

  const licenseParam = ALLOWED_LICENSES.join(",");
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&license=${licenseParam}&page_size=${count}&mature=false`;

  let response: OpenverseResponse;
  try {
    response = await fetchJson(url);
  } catch (err) {
    console.error("Failed to fetch from Openverse:", err);
    return;
  }

  console.log(`Found ${response.result_count} total results, processing ${response.results.length}...`);

  let imported = 0;

  for (const result of response.results) {
    const baseSlug = slugify(result.title || `artwork-${result.id}`);
    let slug = baseSlug;

    // Check if already imported
    const existing = await prisma.artwork.findUnique({ where: { slug } });
    if (existing) {
      console.log(`  Skipping "${result.title}" — already imported (slug: ${slug})`);
      continue;
    }

    // Ensure unique slug
    let counter = 1;
    while (await prisma.artwork.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const ext = path.extname(new URL(result.url).pathname) || ".jpg";
    const originalFilename = `${slug}${ext}`;
    const optimizedFilename = `${slug}.webp`;
    const originalPath = path.join(ORIGINALS_DIR, originalFilename);
    const optimizedPath = path.join(OPTIMIZED_DIR, optimizedFilename);

    console.log(`  Downloading "${result.title}"...`);

    try {
      await downloadFile(result.url, originalPath);
    } catch (err) {
      console.error(`  Failed to download: ${err}`);
      continue;
    }

    console.log(`  Optimizing...`);
    let dimensions: { width: number; height: number };
    try {
      dimensions = await optimizeImage(originalPath, optimizedPath);
    } catch (err) {
      console.error(`  Failed to optimize: ${err}`);
      if (fs.existsSync(originalPath)) fs.unlinkSync(originalPath);
      continue;
    }

    const orientation = detectOrientation(dimensions.width, dimensions.height);

    // Extract nursery-relevant tags
    const allTags = (result.tags || []).map((t) => t.name.toLowerCase());
    const nurseryKeywords = [
      "animal", "animals", "baby", "bear", "bird", "bunny", "butterfly", "cat",
      "child", "children", "cute", "deer", "dog", "elephant", "fairy", "floral",
      "flower", "flowers", "forest", "fox", "giraffe", "heart", "illustration",
      "kitten", "lamb", "lion", "moon", "nature", "nursery", "owl", "painting",
      "pastel", "rabbit", "rainbow", "sheep", "star", "stars", "sun", "tree",
      "unicorn", "vintage", "watercolor", "whale", "woodland",
    ];
    const relevantTags = allTags.filter(
      (t) => nurseryKeywords.some((k) => t.includes(k)) || allTags.length <= 5
    );
    const finalTags = relevantTags.length > 0 ? relevantTags : allTags.slice(0, 5);

    // Determine license name
    let licenseName = "Unknown";
    if (result.license === "cc0") licenseName = "CC0 1.0 Universal";
    else if (result.license === "pdm") licenseName = "Public Domain Mark 1.0";

    // Create artwork record
    const artwork = await prisma.artwork.create({
      data: {
        title: result.title || `Untitled ${slug}`,
        slug,
        description: `Beautiful ${orientation} artwork perfect for nursery wall decor.`,
        tags: finalTags,
        orientation,
        dominantColors: [],
        sourceName: result.source || "Openverse",
        sourceUrl: result.foreign_landing_url || `https://openverse.org/image/${result.id}`,
        creatorName: result.creator || null,
        licenseName,
        licenseUrl: result.license_url || "https://creativecommons.org/publicdomain/zero/1.0/",
        attributionText: result.creator
          ? `"${result.title}" by ${result.creator}, ${licenseName}`
          : `"${result.title}", ${licenseName}`,
        originalAssetUrl: result.url,
        imageOriginal: `/images/originals/${originalFilename}`,
        imageOptimized: `/images/optimized/${optimizedFilename}`,
        imageWidth: dimensions.width,
        imageHeight: dimensions.height,
      },
    });

    // Create variants for all size/material combos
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
    console.log(`  Imported "${artwork.title}" with ${variantData.length} variants`);
  }

  console.log(`\nDone! Imported ${imported} new artworks.`);
}

// Default nursery-themed search queries for seeding
const DEFAULT_QUERIES = [
  "baby animal watercolor",
  "nursery illustration pastel",
  "woodland animal painting",
  "cute animal illustration vintage",
];

async function main() {
  // Ensure output directories exist
  fs.mkdirSync(ORIGINALS_DIR, { recursive: true });
  fs.mkdirSync(OPTIMIZED_DIR, { recursive: true });

  const customQuery = process.argv[2];
  const count = parseInt(process.argv[3] || "6", 10);

  if (customQuery) {
    await importFromOpenverse(customQuery, count);
  } else {
    console.log("Running default nursery art import...");
    for (const query of DEFAULT_QUERIES) {
      await importFromOpenverse(query, count);
    }
  }

  // Create default collections
  const artworks = await prisma.artwork.findMany({ select: { id: true, tags: true } });

  const collections = [
    { name: "Woodland Animals", slug: "woodland-animals", description: "Charming woodland creature art for cozy nurseries", keywords: ["woodland", "forest", "fox", "deer", "bear", "owl", "rabbit"] },
    { name: "Sweet Animals", slug: "sweet-animals", description: "Adorable animal illustrations in soft tones", keywords: ["animal", "animals", "cat", "dog", "bunny", "elephant", "giraffe", "lion"] },
    { name: "Floral & Nature", slug: "floral-nature", description: "Beautiful botanical and nature-inspired prints", keywords: ["flower", "floral", "nature", "tree", "butterfly", "garden"] },
    { name: "Vintage Illustrations", slug: "vintage-illustrations", description: "Timeless vintage artwork with a nostalgic charm", keywords: ["vintage", "illustration", "painting", "watercolor"] },
  ];

  for (const col of collections) {
    const collection = await prisma.collection.upsert({
      where: { slug: col.slug },
      update: { name: col.name, description: col.description },
      create: { name: col.name, slug: col.slug, description: col.description },
    });

    // Link artworks that match keywords
    const matching = artworks.filter((a) =>
      a.tags.some((tag) => col.keywords.some((k) => tag.includes(k)))
    );

    for (let i = 0; i < matching.length; i++) {
      await prisma.collectionArtwork.upsert({
        where: {
          collectionId_artworkId: {
            collectionId: collection.id,
            artworkId: matching[i].id,
          },
        },
        update: { sortOrder: i },
        create: {
          collectionId: collection.id,
          artworkId: matching[i].id,
          sortOrder: i,
        },
      });
    }

    console.log(`Collection "${col.name}": ${matching.length} artworks linked`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

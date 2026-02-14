import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";
import { getPrice, generateSku, PRINT_SIZES, MATERIALS } from "../src/config/pricing";
import type { PrintSize, Material } from "../src/config/pricing";

const prisma = new PrismaClient();

const OPTIMIZED_DIR = path.join(process.cwd(), "public", "images", "optimized");

// Generate a simple colored SVG placeholder
function createPlaceholderSvg(
  title: string,
  width: number,
  height: number,
  bgColor: string
): string {
  const escaped = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bgColor}"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
    font-family="Georgia, serif" font-size="24" fill="#555">${escaped}</text>
</svg>`;
}

const SAMPLE_ARTWORKS = [
  { title: "Sleepy Fox Cub", tags: ["fox", "woodland", "animal", "watercolor"], color: "#FFE4C4", orientation: "portrait" as const },
  { title: "Baby Elephant Parade", tags: ["elephant", "animal", "pastel", "cute"], color: "#D3E4FD", orientation: "landscape" as const },
  { title: "Woodland Bunny", tags: ["bunny", "rabbit", "woodland", "forest"], color: "#E8F5E9", orientation: "portrait" as const },
  { title: "Little Owl on Branch", tags: ["owl", "bird", "woodland", "nature"], color: "#FFF3E0", orientation: "square" as const },
  { title: "Dancing Bear Cubs", tags: ["bear", "woodland", "animal", "illustration"], color: "#F3E5F5", orientation: "landscape" as const },
  { title: "Gentle Deer in Meadow", tags: ["deer", "woodland", "nature", "floral"], color: "#E8EAF6", orientation: "portrait" as const },
  { title: "Watercolor Butterfly Garden", tags: ["butterfly", "garden", "floral", "nature"], color: "#FCE4EC", orientation: "landscape" as const },
  { title: "Baby Giraffe Portrait", tags: ["giraffe", "animal", "pastel", "cute"], color: "#FFFDE7", orientation: "portrait" as const },
  { title: "Moonlit Nursery Scene", tags: ["moon", "star", "night", "illustration"], color: "#E3F2FD", orientation: "landscape" as const },
  { title: "Vintage Rose Bouquet", tags: ["flower", "floral", "vintage", "watercolor"], color: "#FFEBEE", orientation: "portrait" as const },
  { title: "Rainbow Over Mountains", tags: ["rainbow", "nature", "mountain", "illustration"], color: "#E0F7FA", orientation: "landscape" as const },
  { title: "Kitten with Yarn Ball", tags: ["cat", "kitten", "animal", "cute"], color: "#FFF8E1", orientation: "square" as const },
  { title: "Forest Mushroom Village", tags: ["forest", "woodland", "illustration", "vintage"], color: "#F1F8E9", orientation: "portrait" as const },
  { title: "Baby Whale Ocean", tags: ["whale", "ocean", "animal", "watercolor"], color: "#E1F5FE", orientation: "landscape" as const },
  { title: "Sunflower Field", tags: ["flower", "floral", "nature", "sun"], color: "#FFF9C4", orientation: "portrait" as const },
  { title: "Lamb in the Clouds", tags: ["sheep", "lamb", "animal", "pastel"], color: "#F5F5F5", orientation: "square" as const },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  console.log("Seeding database...");

  fs.mkdirSync(OPTIMIZED_DIR, { recursive: true });

  // Clean existing data
  await prisma.collectionArtwork.deleteMany();
  await prisma.variant.deleteMany();
  await prisma.artwork.deleteMany();
  await prisma.collection.deleteMany();

  for (const sample of SAMPLE_ARTWORKS) {
    const slug = slugify(sample.title);
    const dims = {
      portrait: { w: 800, h: 1000 },
      landscape: { w: 1000, h: 800 },
      square: { w: 900, h: 900 },
    }[sample.orientation];

    // Create placeholder SVG
    const svgContent = createPlaceholderSvg(sample.title, dims.w, dims.h, sample.color);
    const svgPath = path.join(OPTIMIZED_DIR, `${slug}.svg`);
    fs.writeFileSync(svgPath, svgContent);

    const artwork = await prisma.artwork.create({
      data: {
        title: sample.title,
        slug,
        description: `A beautiful ${sample.orientation} artwork featuring ${sample.tags.join(", ")} themes. Perfect for nursery wall decor.`,
        tags: sample.tags,
        orientation: sample.orientation,
        dominantColors: [sample.color],
        sourceName: "Seed Data (placeholder)",
        sourceUrl: "https://example.com",
        creatorName: null,
        licenseName: "CC0 1.0 Universal",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
        attributionText: `"${sample.title}" — placeholder for development`,
        originalAssetUrl: "https://example.com/placeholder",
        imageOriginal: `/images/optimized/${slug}.svg`,
        imageOptimized: `/images/optimized/${slug}.svg`,
        imageWidth: dims.w,
        imageHeight: dims.h,
      },
    });

    // Create variants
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
    console.log(`  Created "${sample.title}" with ${variantData.length} variants`);
  }

  // Create collections
  const allArtworks = await prisma.artwork.findMany({ select: { id: true, tags: true } });

  const collections = [
    { name: "Woodland Animals", slug: "woodland-animals", description: "Charming woodland creature art for cozy nurseries", keywords: ["woodland", "forest", "fox", "deer", "bear", "owl", "rabbit"] },
    { name: "Sweet Animals", slug: "sweet-animals", description: "Adorable animal illustrations in soft tones", keywords: ["animal", "cat", "dog", "bunny", "elephant", "giraffe", "lion", "kitten", "whale", "lamb"] },
    { name: "Floral & Nature", slug: "floral-nature", description: "Beautiful botanical and nature-inspired prints", keywords: ["flower", "floral", "nature", "butterfly", "garden", "sun", "rainbow"] },
    { name: "Vintage & Watercolor", slug: "vintage-watercolor", description: "Timeless vintage and watercolor artwork", keywords: ["vintage", "watercolor", "illustration", "painting"] },
  ];

  for (const col of collections) {
    const collection = await prisma.collection.create({
      data: { name: col.name, slug: col.slug, description: col.description },
    });

    const matching = allArtworks.filter((a) =>
      a.tags.some((tag) => col.keywords.some((k) => tag.includes(k)))
    );

    for (let i = 0; i < matching.length; i++) {
      await prisma.collectionArtwork.create({
        data: {
          collectionId: collection.id,
          artworkId: matching[i].id,
          sortOrder: i,
        },
      });
    }

    console.log(`  Collection "${col.name}": ${matching.length} artworks`);
  }

  console.log("\nSeeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

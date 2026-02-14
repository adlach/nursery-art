import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const tag = url.searchParams.get("tag");
  const collection = url.searchParams.get("collection");
  const limit = parseInt(url.searchParams.get("limit") || "50", 10);

  const where: Record<string, unknown> = { isActive: true };
  if (tag) where.tags = { has: tag };

  let artworks;
  if (collection) {
    const col = await prisma.collection.findUnique({
      where: { slug: collection },
      include: { artworks: { include: { artwork: true } } },
    });
    const ids = col?.artworks.map((ca) => ca.artworkId) || [];
    artworks = await prisma.artwork.findMany({
      where: { ...where, id: { in: ids } },
      include: { variants: { where: { isActive: true } } },
      take: limit,
    });
  } else {
    artworks = await prisma.artwork.findMany({
      where,
      include: { variants: { where: { isActive: true } } },
      take: limit,
      orderBy: { createdAt: "desc" },
    });
  }

  return NextResponse.json(artworks);
}

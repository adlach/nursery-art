export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/config/pricing";
import { MATERIALS, MATERIAL_LABELS } from "@/config/pricing";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Browse All Art",
  description: "Browse our full collection of nursery wall art prints on canvas and acrylic.",
};

interface BrowsePageProps {
  searchParams: {
    collection?: string;
    orientation?: string;
    tag?: string;
    material?: string;
    size?: string;
    q?: string;
  };
}

export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const { collection, orientation, tag, material, size, q } = searchParams;

  // Build where clause
  const where: Record<string, unknown> = { isActive: true };

  if (orientation) where.orientation = orientation;
  if (tag) where.tags = { has: tag };
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { tags: { has: q.toLowerCase() } },
    ];
  }

  // Filter by collection
  let collectionData = null;
  if (collection) {
    collectionData = await prisma.collection.findUnique({
      where: { slug: collection },
      include: {
        artworks: {
          orderBy: { sortOrder: "asc" },
          include: { artwork: true },
        },
      },
    });
  }

  let artworks;
  if (collectionData) {
    const artworkIds = collectionData.artworks.map((ca) => ca.artworkId);
    artworks = await prisma.artwork.findMany({
      where: { ...where, id: { in: artworkIds } },
      include: {
        variants: {
          where: {
            isActive: true,
            ...(material ? { material } : {}),
            ...(size ? { size } : {}),
          },
          orderBy: { priceCents: "asc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });
  } else {
    // If material or size filter, only show artworks with matching active variants
    if (material || size) {
      const variantWhere: Record<string, unknown> = { isActive: true };
      if (material) variantWhere.material = material;
      if (size) variantWhere.size = size;

      artworks = await prisma.artwork.findMany({
        where: {
          ...where,
          variants: { some: variantWhere },
        },
        include: {
          variants: {
            where: variantWhere,
            orderBy: { priceCents: "asc" },
            take: 1,
          },
        },
        orderBy: { createdAt: "desc" },
      });
    } else {
      artworks = await prisma.artwork.findMany({
        where,
        include: {
          variants: {
            where: { isActive: true },
            orderBy: { priceCents: "asc" },
            take: 1,
          },
        },
        orderBy: { createdAt: "desc" },
      });
    }
  }

  // Get collections for filter sidebar
  const collections = await prisma.collection.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  // Get all unique tags
  const allArtworks = await prisma.artwork.findMany({
    where: { isActive: true },
    select: { tags: true },
  });
  const allTags = Array.from(new Set(allArtworks.flatMap((a) => a.tags))).sort();

  return (
    <div className="container-page py-10">
      <h1 className="section-heading">
        {collectionData ? collectionData.name : "Browse All Art"}
      </h1>
      {collectionData?.description && (
        <p className="mt-2 text-gray-500">{collectionData.description}</p>
      )}

      <div className="mt-8 flex flex-col gap-8 lg:flex-row">
        {/* Filters sidebar */}
        <aside className="w-full shrink-0 lg:w-56">
          <div className="space-y-6">
            {/* Collections */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
                Collections
              </h3>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link
                    href="/browse"
                    className={`text-sm ${!collection ? "font-medium text-sage-dark" : "text-gray-600 hover:text-gray-900"}`}
                  >
                    All
                  </Link>
                </li>
                {collections.map((col) => (
                  <li key={col.id}>
                    <Link
                      href={`/browse?collection=${col.slug}`}
                      className={`text-sm ${collection === col.slug ? "font-medium text-sage-dark" : "text-gray-600 hover:text-gray-900"}`}
                    >
                      {col.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Orientation */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
                Orientation
              </h3>
              <ul className="mt-2 space-y-1">
                {["portrait", "landscape", "square"].map((o) => (
                  <li key={o}>
                    <Link
                      href={`/browse?${new URLSearchParams({ ...(collection ? { collection } : {}), orientation: o }).toString()}`}
                      className={`text-sm capitalize ${orientation === o ? "font-medium text-sage-dark" : "text-gray-600 hover:text-gray-900"}`}
                    >
                      {o}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Material */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
                Material
              </h3>
              <ul className="mt-2 space-y-1">
                {MATERIALS.map((m) => (
                  <li key={m}>
                    <Link
                      href={`/browse?${new URLSearchParams({ ...(collection ? { collection } : {}), material: m }).toString()}`}
                      className={`text-sm ${material === m ? "font-medium text-sage-dark" : "text-gray-600 hover:text-gray-900"}`}
                    >
                      {MATERIAL_LABELS[m]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tags */}
            {allTags.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
                  Tags
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {allTags.slice(0, 20).map((t) => (
                    <Link
                      key={t}
                      href={`/browse?tag=${t}`}
                      className={`rounded-full px-3 py-1 text-xs ${tag === t ? "bg-sage text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                    >
                      {t}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Clear filters */}
            {(collection || orientation || tag || material || size || q) && (
              <Link href="/browse" className="text-sm text-red-500 hover:text-red-700">
                Clear all filters
              </Link>
            )}
          </div>
        </aside>

        {/* Artwork grid */}
        <div className="flex-1">
          {artworks.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-gray-500">No artworks found matching your filters.</p>
              <Link href="/browse" className="mt-4 inline-block text-sm text-sage-dark hover:underline">
                Clear filters
              </Link>
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-gray-400">
                {artworks.length} {artworks.length === 1 ? "piece" : "pieces"}
              </p>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {artworks.map((art) => {
                  const lowestPrice = art.variants[0]?.priceCents;
                  return (
                    <Link key={art.id} href={`/product/${art.slug}`} className="card group">
                      <div className="relative aspect-[4/5] bg-gray-50">
                        <Image
                          src={art.imageOptimized}
                          alt={art.title}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      </div>
                      <div className="p-4">
                        <h3 className="font-medium text-gray-900 group-hover:text-sage-dark">
                          {art.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {art.tags.slice(0, 3).map((t) => (
                            <span key={t} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                              {t}
                            </span>
                          ))}
                        </div>
                        {lowestPrice && (
                          <p className="mt-2 text-sm font-medium text-gray-700">
                            From {formatPrice(lowestPrice)}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

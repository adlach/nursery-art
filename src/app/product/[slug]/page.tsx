export const dynamic = "force-dynamic";

import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice, SIZE_LABELS, MATERIAL_LABELS } from "@/config/pricing";
import type { PrintSize, Material } from "@/config/pricing";
import type { Metadata } from "next";
import { ProductActions } from "@/components/ProductActions";

interface ProductPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const artwork = await prisma.artwork.findUnique({ where: { slug: params.slug } });
  if (!artwork) return { title: "Not Found" };
  return {
    title: artwork.title,
    description: artwork.description || `${artwork.title} — nursery wall art on canvas and acrylic`,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const artwork = await prisma.artwork.findUnique({
    where: { slug: params.slug },
    include: {
      variants: {
        where: { isActive: true },
        orderBy: [{ size: "asc" }, { material: "asc" }],
      },
    },
  });

  if (!artwork) notFound();

  // Group variants by size and material for the selector
  const sizes = Array.from(new Set(artwork.variants.map((v) => v.size)));
  const materials = Array.from(new Set(artwork.variants.map((v) => v.material)));

  const variantMap: Record<string, { id: string; priceCents: number; sku: string }> = {};
  for (const v of artwork.variants) {
    variantMap[`${v.size}-${v.material}`] = {
      id: v.id,
      priceCents: v.priceCents,
      sku: v.sku,
    };
  }

  return (
    <div className="container-page py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image */}
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-gray-50">
          <Image
            src={artwork.imageOptimized}
            alt={artwork.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
        </div>

        {/* Details */}
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900">{artwork.title}</h1>

          {artwork.description && (
            <p className="mt-4 text-gray-600">{artwork.description}</p>
          )}

          {/* Tags */}
          {artwork.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {artwork.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-sage/10 px-3 py-1 text-xs font-medium text-sage-dark"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Client-side size/material selector + add to cart */}
          <ProductActions
            artwork={{
              id: artwork.id,
              title: artwork.title,
              slug: artwork.slug,
              imageOptimized: artwork.imageOptimized,
            }}
            sizes={sizes}
            materials={materials}
            variantMap={variantMap}
          />

          {/* Attribution section */}
          <div className="mt-10 rounded-lg border border-gray-200 bg-gray-50 p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
              Artwork Attribution
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex gap-2">
                <dt className="font-medium text-gray-600">License:</dt>
                <dd>
                  <a
                    href={artwork.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sage-dark hover:underline"
                  >
                    {artwork.licenseName}
                  </a>
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-gray-600">Source:</dt>
                <dd>
                  <a
                    href={artwork.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sage-dark hover:underline"
                  >
                    {artwork.sourceName}
                  </a>
                </dd>
              </div>
              {artwork.creatorName && (
                <div className="flex gap-2">
                  <dt className="font-medium text-gray-600">Creator:</dt>
                  <dd className="text-gray-700">{artwork.creatorName}</dd>
                </div>
              )}
              {artwork.attributionText && (
                <div className="flex gap-2">
                  <dt className="font-medium text-gray-600">Attribution:</dt>
                  <dd className="text-gray-700">{artwork.attributionText}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

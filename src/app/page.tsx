export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/config/pricing";

async function getFeaturedCollections() {
  return prisma.collection.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    take: 4,
    include: {
      artworks: {
        take: 4,
        orderBy: { sortOrder: "asc" },
        include: {
          artwork: {
            include: { variants: { where: { isActive: true }, take: 1, orderBy: { priceCents: "asc" } } },
          },
        },
      },
    },
  });
}

async function getFeaturedArtworks() {
  return prisma.artwork.findMany({
    where: { isActive: true },
    take: 8,
    orderBy: { createdAt: "desc" },
    include: { variants: { where: { isActive: true }, take: 1, orderBy: { priceCents: "asc" } } },
  });
}

export default async function HomePage() {
  const [collections, artworks] = await Promise.all([
    getFeaturedCollections(),
    getFeaturedArtworks(),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-sage/10 via-cream to-blush/20 py-20 sm:py-28">
        <div className="container-page text-center">
          <h1 className="font-display text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
            Art for Little Dreamers
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
            Curated, license-free artwork printed on premium canvas and acrylic.
            Perfect for creating a beautiful nursery that inspires wonder.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/browse" className="btn-primary">
              Browse Collection
            </Link>
            <Link href="/about" className="btn-secondary">
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      {collections.length > 0 && (
        <section className="py-16">
          <div className="container-page">
            <h2 className="section-heading text-center">Collections</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-gray-500">
              Explore our curated collections of nursery wall art
            </p>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {collections.map((col) => (
                <Link
                  key={col.id}
                  href={`/browse?collection=${col.slug}`}
                  className="card group p-6 text-center"
                >
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sage/10">
                    <span className="text-2xl">
                      {col.slug.includes("woodland")
                        ? "🦊"
                        : col.slug.includes("animal")
                          ? "🐘"
                          : col.slug.includes("floral")
                            ? "🌸"
                            : "🎨"}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-gray-900 group-hover:text-sage-dark">
                    {col.name}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">{col.description}</p>
                  <p className="mt-2 text-xs text-sage-dark">
                    {col.artworks.length} {col.artworks.length === 1 ? "piece" : "pieces"}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Artworks */}
      {artworks.length > 0 && (
        <section className="bg-white py-16">
          <div className="container-page">
            <h2 className="section-heading text-center">New Arrivals</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-gray-500">
              The latest additions to our nursery art collection
            </p>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium text-gray-900 group-hover:text-sage-dark">
                        {art.title}
                      </h3>
                      {lowestPrice && (
                        <p className="mt-1 text-sm text-gray-500">
                          From {formatPrice(lowestPrice)}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="mt-10 text-center">
              <Link href="/browse" className="btn-primary">
                View All Art
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Trust banner */}
      <section className="bg-sage/5 py-12">
        <div className="container-page">
          <div className="grid gap-8 text-center sm:grid-cols-3">
            <div>
              <div className="text-2xl">🖼️</div>
              <h3 className="mt-2 font-medium text-gray-900">Premium Printing</h3>
              <p className="mt-1 text-sm text-gray-500">
                Gallery-quality canvas and crystal-clear acrylic prints
              </p>
            </div>
            <div>
              <div className="text-2xl">📜</div>
              <h3 className="mt-2 font-medium text-gray-900">License-Free Art</h3>
              <p className="mt-1 text-sm text-gray-500">
                All artwork is CC0 or Public Domain — ethically sourced
              </p>
            </div>
            <div>
              <div className="text-2xl">📦</div>
              <h3 className="mt-2 font-medium text-gray-900">Careful Packaging</h3>
              <p className="mt-1 text-sm text-gray-500">
                Securely packaged and shipped to arrive in perfect condition
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/config/pricing";
import { VariantToggle } from "@/components/VariantToggle";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin — Artworks" };

export default async function AdminPage() {
  const artworks = await prisma.artwork.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      variants: { orderBy: [{ size: "asc" }, { material: "asc" }] },
      collections: { include: { collection: { select: { name: true } } } },
    },
  });

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <div className="container-page py-10">
      <div className="flex items-center justify-between">
        <h1 className="section-heading">Admin Dashboard</h1>
        <Link href="/admin/import" className="btn-primary">
          Import Art
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card p-6">
          <div className="text-sm text-gray-500">Total Artworks</div>
          <div className="mt-1 text-2xl font-bold text-gray-900">{artworks.length}</div>
        </div>
        <div className="card p-6">
          <div className="text-sm text-gray-500">Active Variants</div>
          <div className="mt-1 text-2xl font-bold text-gray-900">
            {artworks.reduce((sum, a) => sum + a.variants.filter((v) => v.isActive).length, 0)}
          </div>
        </div>
        <div className="card p-6">
          <div className="text-sm text-gray-500">Recent Orders</div>
          <div className="mt-1 text-2xl font-bold text-gray-900">{orders.length}</div>
        </div>
      </div>

      {/* Recent Orders */}
      {orders.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 text-xs uppercase text-gray-400">
                <tr>
                  <th className="pb-3 pr-4">Order ID</th>
                  <th className="pb-3 pr-4">Email</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-mono text-xs">{order.id.substring(0, 12)}...</td>
                    <td className="py-3 pr-4">{order.email || "—"}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          order.status === "paid"
                            ? "bg-green-100 text-green-700"
                            : order.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4">{formatPrice(order.totalCents)}</td>
                    <td className="py-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Artworks list */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold text-gray-900">Artworks ({artworks.length})</h2>
        <div className="mt-4 space-y-6">
          {artworks.map((artwork) => (
            <div key={artwork.id} className="card p-6">
              <div className="flex gap-4">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded bg-gray-50">
                  <Image
                    src={artwork.imageOptimized}
                    alt={artwork.title}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-gray-900">{artwork.title}</h3>
                      <p className="text-xs text-gray-400">
                        {artwork.slug} &middot; {artwork.orientation} &middot;{" "}
                        {artwork.licenseName}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {artwork.tags.map((t) => (
                          <span key={t} className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        artwork.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {artwork.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  {/* Variants table */}
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-gray-100 text-gray-400">
                        <tr>
                          <th className="pb-1 pr-3">Size</th>
                          <th className="pb-1 pr-3">Material</th>
                          <th className="pb-1 pr-3">Price</th>
                          <th className="pb-1 pr-3">SKU</th>
                          <th className="pb-1">Active</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {artwork.variants.map((v) => (
                          <tr key={v.id}>
                            <td className="py-1 pr-3">{v.size}</td>
                            <td className="py-1 pr-3">{v.material}</td>
                            <td className="py-1 pr-3">{formatPrice(v.priceCents)}</td>
                            <td className="py-1 pr-3 font-mono">{v.sku}</td>
                            <td className="py-1">
                              <VariantToggle variantId={v.id} initialActive={v.isActive} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart";
import { formatPrice, SIZE_LABELS, MATERIAL_LABELS } from "@/config/pricing";
import type { PrintSize, Material } from "@/config/pricing";

interface ProductActionsProps {
  artwork: {
    id: string;
    title: string;
    slug: string;
    imageOptimized: string;
  };
  sizes: string[];
  materials: string[];
  variantMap: Record<string, { id: string; priceCents: number; sku: string }>;
}

export function ProductActions({ artwork, sizes, materials, variantMap }: ProductActionsProps) {
  const [selectedSize, setSelectedSize] = useState(sizes[0] || "");
  const [selectedMaterial, setSelectedMaterial] = useState(materials[0] || "");
  const [added, setAdded] = useState(false);

  const key = `${selectedSize}-${selectedMaterial}`;
  const variant = variantMap[key];

  function handleAddToCart() {
    if (!variant) return;
    addToCart({
      variantId: variant.id,
      artworkId: artwork.id,
      artworkTitle: artwork.title,
      artworkSlug: artwork.slug,
      imageUrl: artwork.imageOptimized,
      size: selectedSize,
      material: selectedMaterial,
      priceCents: variant.priceCents,
      sku: variant.sku,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Size selector */}
      <div>
        <label className="text-sm font-medium text-gray-700">Size</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {sizes.map((size) => {
            const label = SIZE_LABELS[size as PrintSize] || size;
            return (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`rounded-lg border px-4 py-2 text-sm transition-colors ${
                  selectedSize === size
                    ? "border-sage bg-sage text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:border-sage/50"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Material selector */}
      <div>
        <label className="text-sm font-medium text-gray-700">Material</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {materials.map((mat) => {
            const label = MATERIAL_LABELS[mat as Material] || mat;
            return (
              <button
                key={mat}
                onClick={() => setSelectedMaterial(mat)}
                className={`rounded-lg border px-4 py-2 text-sm transition-colors ${
                  selectedMaterial === mat
                    ? "border-sage bg-sage text-white"
                    : "border-gray-200 bg-white text-gray-700 hover:border-sage/50"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price + Add to Cart */}
      {variant ? (
        <div className="flex items-center gap-6">
          <span className="text-2xl font-bold text-gray-900">
            {formatPrice(variant.priceCents)}
          </span>
          <button onClick={handleAddToCart} className="btn-primary" disabled={added}>
            {added ? "Added!" : "Add to Cart"}
          </button>
        </div>
      ) : (
        <p className="text-sm text-gray-500">
          This combination is not available.
        </p>
      )}
    </div>
  );
}

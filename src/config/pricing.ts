/**
 * Pricing configuration for nursery art variants.
 * All prices in cents (USD).
 * Adjust values here to change pricing across the entire store.
 */

export type PrintSize = "8x10" | "11x14" | "12x16" | "16x20" | "18x24" | "24x36";
export type Material = "CANVAS" | "ACRYLIC";

export const PRINT_SIZES: PrintSize[] = ["8x10", "11x14", "12x16", "16x20", "18x24", "24x36"];
export const MATERIALS: Material[] = ["CANVAS", "ACRYLIC"];

export const SIZE_LABELS: Record<PrintSize, string> = {
  "8x10": '8" x 10"',
  "11x14": '11" x 14"',
  "12x16": '12" x 16"',
  "16x20": '16" x 20"',
  "18x24": '18" x 24"',
  "24x36": '24" x 36"',
};

export const MATERIAL_LABELS: Record<Material, string> = {
  CANVAS: "Canvas Print",
  ACRYLIC: "Acrylic Print",
};

// Base prices by size (canvas). Acrylic uses a multiplier.
const BASE_PRICE_CANVAS: Record<PrintSize, number> = {
  "8x10": 3900,
  "11x14": 5900,
  "12x16": 6900,
  "16x20": 8900,
  "18x24": 10900,
  "24x36": 14900,
};

// Acrylic costs ~60% more than canvas
const ACRYLIC_MULTIPLIER = 1.6;

export function getPrice(size: PrintSize, material: Material): number {
  const base = BASE_PRICE_CANVAS[size];
  if (material === "ACRYLIC") {
    return Math.round(base * ACRYLIC_MULTIPLIER);
  }
  return base;
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function generateSku(slug: string, size: PrintSize, material: Material): string {
  const sizeCode = size.replace("x", "");
  const matCode = material.substring(0, 3);
  const slugCode = slug.substring(0, 20).toUpperCase().replace(/-/g, "");
  return `${slugCode}-${sizeCode}-${matCode}`;
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  getCart,
  updateQuantity,
  removeFromCart,
  getCartTotal,
  type CartItem,
} from "@/lib/cart";
import { formatPrice, SIZE_LABELS, MATERIAL_LABELS } from "@/config/pricing";
import type { PrintSize, Material } from "@/config/pricing";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setItems(getCart());
    function handleUpdate() {
      setItems(getCart());
    }
    window.addEventListener("cart-updated", handleUpdate);
    return () => window.removeEventListener("cart-updated", handleUpdate);
  }, []);

  const total = getCartTotal(items);

  async function handleCheckout() {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Failed to create checkout session");
        setLoading(false);
      }
    } catch {
      alert("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="section-heading">Your Cart</h1>
        <p className="mt-4 text-gray-500">Your cart is empty.</p>
        <Link href="/browse" className="btn-primary mt-6 inline-block">
          Browse Art
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="section-heading">Your Cart</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.variantId} className="card flex gap-4 p-4">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                  <Image
                    src={item.imageUrl}
                    alt={item.artworkTitle}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
                <div className="flex flex-1 flex-col">
                  <Link
                    href={`/product/${item.artworkSlug}`}
                    className="font-medium text-gray-900 hover:text-sage-dark"
                  >
                    {item.artworkTitle}
                  </Link>
                  <p className="text-sm text-gray-500">
                    {SIZE_LABELS[item.size as PrintSize] || item.size} &middot;{" "}
                    {MATERIAL_LABELS[item.material as Material] || item.material}
                  </p>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-sm hover:bg-gray-50"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 text-sm hover:bg-gray-50"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeFromCart(item.variantId)}
                        className="ml-2 text-xs text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <span className="font-medium text-gray-900">
                      {formatPrice(item.priceCents * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="text-gray-900">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping</span>
                <span className="text-gray-500">Calculated at checkout</span>
              </div>
              <div className="border-t border-gray-100 pt-2">
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="btn-primary mt-6 w-full disabled:opacity-50"
            >
              {loading ? "Redirecting..." : "Proceed to Checkout"}
            </button>
            <Link
              href="/browse"
              className="mt-3 block text-center text-sm text-gray-500 hover:text-gray-700"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

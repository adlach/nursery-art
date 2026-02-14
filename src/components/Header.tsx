"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getCart, getCartCount, type CartItem } from "@/lib/cart";

export function Header() {
  const [cartCount, setCartCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    function updateCount() {
      setCartCount(getCartCount(getCart()));
    }
    updateCount();
    window.addEventListener("cart-updated", updateCount);
    window.addEventListener("storage", updateCount);
    return () => {
      window.removeEventListener("cart-updated", updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="font-display text-xl font-bold text-gray-900">
          Nursery Room Art
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/browse"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            Browse
          </Link>
          <Link
            href="/about"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            About
          </Link>
          <Link
            href="/shipping"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
          >
            Shipping
          </Link>
          <Link href="/cart" className="relative text-sm font-medium text-gray-600 hover:text-gray-900">
            Cart
            {cartCount > 0 && (
              <span className="absolute -right-4 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-sage text-xs text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-t border-gray-100 bg-white md:hidden">
          <nav className="container-page flex flex-col gap-4 py-4">
            <Link href="/browse" className="text-sm font-medium text-gray-600" onClick={() => setMobileMenuOpen(false)}>
              Browse
            </Link>
            <Link href="/about" className="text-sm font-medium text-gray-600" onClick={() => setMobileMenuOpen(false)}>
              About
            </Link>
            <Link href="/shipping" className="text-sm font-medium text-gray-600" onClick={() => setMobileMenuOpen(false)}>
              Shipping
            </Link>
            <Link href="/cart" className="text-sm font-medium text-gray-600" onClick={() => setMobileMenuOpen(false)}>
              Cart ({cartCount})
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

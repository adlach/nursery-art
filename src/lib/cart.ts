"use client";

export interface CartItem {
  variantId: string;
  artworkId: string;
  artworkTitle: string;
  artworkSlug: string;
  imageUrl: string;
  size: string;
  material: string;
  priceCents: number;
  quantity: number;
  sku: string;
}

const CART_KEY = "nursery-art-cart";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
}

export function addToCart(item: Omit<CartItem, "quantity">): void {
  const cart = getCart();
  const existing = cart.find((i) => i.variantId === item.variantId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }
  saveCart(cart);
}

export function updateQuantity(variantId: string, quantity: number): void {
  let cart = getCart();
  if (quantity <= 0) {
    cart = cart.filter((i) => i.variantId !== variantId);
  } else {
    const item = cart.find((i) => i.variantId === variantId);
    if (item) item.quantity = quantity;
  }
  saveCart(cart);
}

export function removeFromCart(variantId: string): void {
  const cart = getCart().filter((i) => i.variantId !== variantId);
  saveCart(cart);
}

export function clearCart(): void {
  saveCart([]);
}

export function getCartTotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
}

export function getCartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

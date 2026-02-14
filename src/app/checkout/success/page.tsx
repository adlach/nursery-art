"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { clearCart } from "@/lib/cart";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    clearCart();
  }, []);

  return (
    <div className="container-page py-20 text-center">
      <div className="mx-auto max-w-lg">
        <div className="text-5xl">🎉</div>
        <h1 className="mt-6 font-display text-3xl font-bold text-gray-900">
          Thank You for Your Order!
        </h1>
        <p className="mt-4 text-gray-600">
          Your order has been confirmed and you&apos;ll receive a confirmation email shortly.
          We&apos;re excited to help make your nursery beautiful!
        </p>
        {sessionId && (
          <p className="mt-2 text-xs text-gray-400">
            Order reference: {sessionId.substring(0, 20)}...
          </p>
        )}
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/browse" className="btn-primary">
            Continue Shopping
          </Link>
          <Link href="/" className="btn-secondary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-20 text-center">
          <p className="text-gray-500">Loading...</p>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}

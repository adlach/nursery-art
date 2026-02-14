import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Returns & Exchanges",
  description: "Return and exchange policy for Nursery Room Art.",
};

export default function ReturnsPage() {
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="section-heading">Returns & Exchanges</h1>

        <div className="mt-8 space-y-6 text-gray-600 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-gray-900">
            Satisfaction Guarantee
          </h2>
          <p>
            We want you to love your nursery art! If you&apos;re not completely satisfied with
            your purchase, we offer a 30-day return policy.
          </p>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Return Policy
          </h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>Items may be returned within 30 days of delivery.</li>
            <li>Items must be in original, undamaged condition.</li>
            <li>Return shipping costs are the responsibility of the buyer.</li>
            <li>Refunds are processed within 5-7 business days of receiving the return.</li>
          </ul>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Damaged Items
          </h2>
          <p>
            If your print arrives damaged, please contact us within 48 hours of delivery with
            photos of the damage. We&apos;ll send a free replacement at no cost to you.
          </p>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Exchanges
          </h2>
          <p>
            Want a different size or material? We&apos;re happy to exchange your print. Simply
            return the original and place a new order. If there&apos;s a price difference,
            we&apos;ll adjust accordingly.
          </p>
        </div>
      </div>
    </div>
  );
}

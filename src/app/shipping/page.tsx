import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping Information",
  description: "Shipping details for Nursery Room Art orders.",
};

export default function ShippingPage() {
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="section-heading">Shipping Information</h1>

        <div className="mt-8 space-y-6 text-gray-600 leading-relaxed">
          <h2 className="font-display text-xl font-semibold text-gray-900">
            Processing Time
          </h2>
          <p>
            All prints are produced on demand. Please allow 3-5 business days for production
            before shipping.
          </p>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Shipping Methods
          </h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Standard Shipping (US):</strong> 5-7 business days after production.
            </li>
            <li>
              <strong>Express Shipping (US):</strong> 2-3 business days after production.
            </li>
            <li>
              <strong>International:</strong> 7-14 business days after production. Available
              to Canada, UK, and Australia.
            </li>
          </ul>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Packaging
          </h2>
          <p>
            Every print is carefully packaged to ensure it arrives in perfect condition. Canvas
            prints are protected with corner guards and wrapped in protective film. Acrylic
            prints are cushioned with foam padding and shipped in sturdy boxes.
          </p>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Order Tracking
          </h2>
          <p>
            You&apos;ll receive a shipping confirmation email with tracking information once your
            order ships.
          </p>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Questions?
          </h2>
          <p>
            If you have any questions about shipping, please don&apos;t hesitate to reach out.
          </p>
        </div>
      </div>
    </div>
  );
}

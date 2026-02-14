import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Nursery Room Art and our mission to bring beautiful, ethically sourced art to nurseries.",
};

export default function AboutPage() {
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="section-heading">About Nursery Room Art</h1>

        <div className="mt-8 space-y-6 text-gray-600 leading-relaxed">
          <p>
            Welcome to Nursery Room Art! We believe every child deserves a beautiful space to grow,
            dream, and be inspired. Our mission is to make it easy for parents to find and
            purchase stunning wall art for their little one&apos;s nursery.
          </p>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Ethically Sourced Art
          </h2>
          <p>
            Every piece in our collection is sourced from the public domain or released under a
            CC0 (Creative Commons Zero) license. This means the artwork is free from copyright
            restrictions and can be used for any purpose. We carefully curate and verify the
            licensing status of every piece before adding it to our store.
          </p>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Premium Quality Prints
          </h2>
          <p>
            We offer two premium printing options to suit your style and budget:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Canvas Prints:</strong> Museum-quality canvas stretched over a wooden frame.
              Ready to hang with a classic, warm look that adds texture to any room.
            </li>
            <li>
              <strong>Acrylic Prints:</strong> Your chosen artwork printed behind crystal-clear
              acrylic glass. The result is a vibrant, modern look with incredible depth and color
              saturation.
            </li>
          </ul>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Transparency & Attribution
          </h2>
          <p>
            Even though CC0 and public domain works don&apos;t legally require attribution, we
            believe in transparency. Every product page includes full source information: where
            the art came from, who created it (when known), and the specific license under which
            it was released.
          </p>

          <h2 className="font-display text-xl font-semibold text-gray-900">
            Multiple Sizes
          </h2>
          <p>
            From small accent pieces (8&quot; x 10&quot;) to statement wall art (24&quot; x 36&quot;),
            we offer a range of sizes to fit any nursery wall. All prints are produced on demand
            to reduce waste.
          </p>
        </div>
      </div>
    </div>
  );
}

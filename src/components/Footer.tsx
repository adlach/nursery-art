import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="container-page py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="font-display text-lg font-bold text-gray-900">Nursery Room Art</h3>
            <p className="mt-2 text-sm text-gray-500">
              Beautiful, license-free wall art printed on premium canvas and acrylic for your little
              one&apos;s room.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400">Shop</h4>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/browse" className="text-sm text-gray-600 hover:text-gray-900">
                  Browse All
                </Link>
              </li>
              <li>
                <Link href="/browse?material=CANVAS" className="text-sm text-gray-600 hover:text-gray-900">
                  Canvas Prints
                </Link>
              </li>
              <li>
                <Link href="/browse?material=ACRYLIC" className="text-sm text-gray-600 hover:text-gray-900">
                  Acrylic Prints
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400">Help</h4>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/shipping" className="text-sm text-gray-600 hover:text-gray-900">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link href="/returns" className="text-sm text-gray-600 hover:text-gray-900">
                  Returns & Exchanges
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-sm text-gray-600 hover:text-gray-900">
                  About Us
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-400">Legal</h4>
            <ul className="mt-3 space-y-2">
              <li>
                <span className="text-sm text-gray-500">All artwork is CC0 / Public Domain</span>
              </li>
              <li>
                <span className="text-sm text-gray-500">
                  Source and license info on every product page
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-gray-100 pt-6 text-center text-xs text-gray-400">
          &copy; {new Date().getFullYear()} Nursery Room Art. All artwork used is in the public domain
          or licensed under CC0.
        </div>
      </div>
    </footer>
  );
}

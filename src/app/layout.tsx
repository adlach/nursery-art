import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Nursery Room Art — Beautiful Wall Art for Baby's Room",
    template: "%s | Nursery Room Art",
  },
  description:
    "Curated collection of beautiful, license-free nursery wall art printed on premium canvas and acrylic. Woodland animals, florals, vintage illustrations, and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

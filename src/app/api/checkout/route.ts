import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validations";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.parse(body);

    // Fetch all variants
    const variantIds = parsed.items.map((i) => i.variantId);
    const variants = await prisma.variant.findMany({
      where: { id: { in: variantIds }, isActive: true },
      include: { artwork: { select: { title: true, imageOptimized: true, slug: true } } },
    });

    if (variants.length !== parsed.items.length) {
      return NextResponse.json(
        { error: "One or more items are no longer available" },
        { status: 400 }
      );
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    // Build Stripe line items
    const lineItems = parsed.items.map((item) => {
      const variant = variants.find((v) => v.id === item.variantId)!;
      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: `${variant.artwork.title} — ${variant.size} ${variant.material}`,
            images: [`${siteUrl}${variant.artwork.imageOptimized}`],
          },
          unit_amount: variant.priceCents,
        },
        quantity: item.quantity,
      };
    });

    // Create line items snapshot for order record
    const lineItemsSnapshot = parsed.items.map((item) => {
      const variant = variants.find((v) => v.id === item.variantId)!;
      return {
        variantId: variant.id,
        sku: variant.sku,
        artworkTitle: variant.artwork.title,
        size: variant.size,
        material: variant.material,
        priceCents: variant.priceCents,
        quantity: item.quantity,
      };
    });

    const totalCents = lineItemsSnapshot.reduce(
      (sum, li) => sum + li.priceCents * li.quantity,
      0
    );

    const session = await getStripe().checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: lineItems,
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cart`,
      shipping_address_collection: {
        allowed_countries: ["US", "CA", "GB", "AU"],
      },
    });

    // Create order record
    await prisma.order.create({
      data: {
        stripeSessionId: session.id,
        status: "pending",
        email: "",
        totalCents,
        lineItems: lineItemsSnapshot,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    if (error instanceof Error && error.message.includes("parse")) {
      return NextResponse.json({ error: "Invalid request data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

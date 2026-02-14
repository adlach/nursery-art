import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const { isActive } = body;

    if (typeof isActive !== "boolean") {
      return NextResponse.json({ error: "isActive must be a boolean" }, { status: 400 });
    }

    const variant = await prisma.variant.update({
      where: { id: params.id },
      data: { isActive },
    });

    return NextResponse.json(variant);
  } catch {
    return NextResponse.json({ error: "Failed to update variant" }, { status: 500 });
  }
}

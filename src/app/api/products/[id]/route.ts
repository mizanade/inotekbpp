import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  shortDesc: z.string().min(1).optional(),
  longDesc: z.string().optional(),
  sku: z.string().min(1).optional(),
  price: z.coerce.number().int().positive().optional(),
  stock: z.coerce.number().int().nonnegative().optional(),
  weightGram: z.coerce.number().int().positive().optional(),
  imageUrl: z.string().min(1).optional(),
  status: z.enum(["DRAFT", "ACTIVE", "PUBLISHED", "ARCHIVED"]).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = updateSchema.parse(body);

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const product = await prisma.product.update({
      where: { id },
      data: parsed,
      include: { merchant: true },
    });
    return NextResponse.json(product);
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      const messages = err.issues.map((i: any) => i.message).join("; ");
      return NextResponse.json({ error: messages }, { status: 400 });
    }
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "SKU already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

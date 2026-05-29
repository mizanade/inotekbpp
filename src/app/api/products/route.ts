import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  merchantId: z.string().min(1, "Merchant is required"),
  name: z.string().min(1, "Name is required"),
  shortDesc: z.string().min(1, "Short description is required"),
  longDesc: z.string().optional().default(""),
  sku: z.string().min(1, "SKU is required"),
  price: z.coerce.number().int().positive("Price must be positive"),
  stock: z.coerce.number().int().nonnegative("Stock must be non-negative"),
  weightGram: z.coerce.number().int().positive().default(500),
  imageUrl: z.string().min(1, "Image URL is required"),
});

export async function GET() {
  const products = await prisma.product.findMany({
    include: { merchant: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSchema.parse(body);

    const merchant = await prisma.merchant.findUnique({
      where: { id: parsed.merchantId },
    });
    if (!merchant) {
      return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
    }

    const product = await prisma.product.create({
      data: {
        merchantId: parsed.merchantId,
        name: parsed.name,
        shortDesc: parsed.shortDesc,
        longDesc: parsed.longDesc || null,
        sku: parsed.sku,
        price: parsed.price,
        stock: parsed.stock,
        weightGram: parsed.weightGram,
        imageUrl: parsed.imageUrl,
      },
      include: { merchant: true },
    });
    return NextResponse.json(product, { status: 201 });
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

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generatePublishPayload } from "@/lib/ion";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: { merchant: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    if (!product.merchant) {
      return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
    }

    const payload = generatePublishPayload({
      id: product.id,
      name: product.name,
      shortDesc: product.shortDesc,
      sku: product.sku,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl,
      merchant: {
        id: product.merchant.id,
        name: product.merchant.name,
        shortDesc: product.merchant.shortDesc,
      },
    });

    const publishUrl = process.env.ONIX_PUBLISH_URL || "http://localhost:8082/bap/caller/publish";
    console.log("Publishing to ONIX with payload:", payload);
    const response = await fetch(publishUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const responseData = await response.json().catch(() => null);

    if (response.ok) {
      await prisma.product.update({
        where: { id: product.id },
        data: {
          status: "PUBLISHED",
          ionCatalogId: `catalog-${product.sku}`,
          ionResourceId: `res-${product.sku}`,
          ionOfferId: `offer-${product.sku}`,
          lastPublishedAt: new Date(),
        },
      });
    }

    return NextResponse.json({
      success: response.ok,
      statusCode: response.status,
      payload,
      response: responseData,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Publish failed" },
      { status: 500 }
    );
  }
}

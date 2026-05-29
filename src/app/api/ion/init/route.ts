import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findResourceItem, findBuyerInfo } from "@/lib/ion";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const found = findResourceItem(payload);
    const buyer = findBuyerInfo(payload);

    if (!found) {
      return NextResponse.json(
        { error: "No resource found in payload" },
        { status: 400 }
      );
    }

    const product = await prisma.product.findFirst({
      where: {
        OR: [
          { ionResourceId: found.resourceId },
          { sku: found.resourceId.replace("res-", "") },
          { id: found.resourceId },
        ],
      },
      include: { merchant: true },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    if (product.stock < found.quantity) {
      return NextResponse.json(
        { error: "Insufficient stock" },
        { status: 400 }
      );
    }

    const itemTotal = product.price * found.quantity;
    const deliveryFee = 10000;
    const totalAmount = itemTotal + deliveryFee;

    const response = {
      context: {
        ...(payload.context || {}),
        action: "on_init",
        timestamp: new Date().toISOString(),
        messageId: crypto.randomUUID(),
      },
      message: {
        order: {
          provider: {
            id: product.merchant.id,
            descriptor: { name: product.merchant.name },
          },
          items: [
            {
              id: product.id,
              resourceId: product.ionResourceId || `res-${product.sku}`,
              descriptor: {
                name: product.name,
                shortDesc: product.shortDesc,
              },
              price: {
                currency: "IDR",
                value: String(product.price),
              },
              quantity: {
                value: found.quantity,
              },
            },
          ],
          buyer: {
            name: buyer.name,
            phone: buyer.phone,
            email: buyer.email,
          },
          billing: {
            name: buyer.name,
            phone: buyer.phone,
            address: {
              formattedAddress: buyer.address,
            },
          },
          quote: {
            price: {
              currency: "IDR",
              value: String(totalAmount),
            },
            breakup: [
              {
                type: "item",
                title: product.name,
                price: {
                  currency: "IDR",
                  value: String(itemTotal),
                },
              },
              {
                type: "delivery",
                title: "Biaya Pengiriman",
                price: {
                  currency: "IDR",
                  value: String(deliveryFee),
                },
              },
            ],
            ttl: "PT30S",
          },
          payment: {
            type: "PREPAID",
            paymentRail: "QRIS",
            collectedBy: "BAP",
          },
        },
      },
    };

    return NextResponse.json(response);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}

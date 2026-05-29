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

    const order = await prisma.order.create({
      data: {
        buyerName: buyer.name || null,
        buyerPhone: buyer.phone || null,
        buyerEmail: buyer.email || null,
        buyerAddress: buyer.address || null,
        totalAmount,
        status: "CONFIRMED",
        rawPayload: payload,
        items: {
          create: {
            productId: product.id,
            quantity: found.quantity,
            price: product.price,
          },
        },
      },
      include: { items: true },
    });

    await prisma.product.update({
      where: { id: product.id },
      data: { stock: product.stock - found.quantity },
    });

    const response = {
      context: {
        ...(payload.context || {}),
        action: "on_confirm",
        timestamp: new Date().toISOString(),
        messageId: crypto.randomUUID(),
      },
      message: {
        order: {
          id: order.id,
          status: "CONFIRMED",
          provider: {
            id: product.id,
            descriptor: { name: product.name },
          },
          items: [
            {
              id: product.id,
              resourceId: found.resourceId,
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

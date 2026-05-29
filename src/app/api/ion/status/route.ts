import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import crypto from "crypto";

const statusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["CREATED", "CONFIRMED", "PACKING", "SHIPPED", "DELIVERED", "CANCELLED"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = statusSchema.parse(body);

    const order = await prisma.order.findUnique({ where: { id: parsed.orderId } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updated = await prisma.order.update({
      where: { id: parsed.orderId },
      data: { status: parsed.status },
    });

    const response = {
      context: {
        action: "on_status",
        timestamp: new Date().toISOString(),
        messageId: crypto.randomUUID(),
      },
      message: {
        order: {
          id: updated.id,
          status: updated.status,
        },
      },
    };

    return NextResponse.json(response);
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      const messages = err.issues.map((i: any) => i.message).join("; ");
      return NextResponse.json({ error: messages }, { status: 400 });
    }
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}

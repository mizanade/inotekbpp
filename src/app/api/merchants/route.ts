import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1, "Nama merchant wajib diisi"),
  shortDesc: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export async function GET() {
  const merchants = await prisma.merchant.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(merchants);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSchema.parse(body);
    const merchant = await prisma.merchant.create({
      data: {
        name: parsed.name,
        shortDesc: parsed.shortDesc || null,
        email: parsed.email || null,
        phone: parsed.phone || null,
        address: parsed.address || null,
      },
    });
    return NextResponse.json(merchant, { status: 201 });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      const messages = err.issues.map((i: any) => i.message).join("; ");
      return NextResponse.json({ error: messages }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

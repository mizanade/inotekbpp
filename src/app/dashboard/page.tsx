import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getStats() {
  const [merchantCount, productCount, publishedCount, orderCount] = await Promise.all([
    prisma.merchant.count(),
    prisma.product.count(),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.order.count(),
  ]);
  return { merchantCount, productCount, publishedCount, orderCount };
}

export default async function DashboardPage() {
  const stats = await getStats();

  const cards = [
    { label: "Total Merchants", value: stats.merchantCount },
    { label: "Total Products", value: stats.productCount },
    { label: "Published Products", value: stats.publishedCount },
    { label: "Total Orders", value: stats.orderCount },
  ];

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-lg border p-4 shadow-sm">
            <div className="text-sm text-zinc-500">{card.label}</div>
            <div className="text-2xl font-bold mt-1">{card.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

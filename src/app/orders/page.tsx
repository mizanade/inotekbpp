"use client";

import { useEffect, useState } from "react";

type OrderItem = {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product: { name: string; sku: string };
};

type Order = {
  id: string;
  externalOrderId: string | null;
  buyerName: string | null;
  buyerPhone: string | null;
  buyerEmail: string | null;
  buyerAddress: string | null;
  totalAmount: number;
  status: string;
  items: OrderItem[];
  createdAt: string;
};

const statusColors: Record<string, string> = {
  CREATED: "bg-zinc-100 text-zinc-500",
  CONFIRMED: "bg-blue-100 text-blue-700",
  PACKING: "bg-yellow-100 text-yellow-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = async () => {
    const res = await fetch("/api/orders");
    const data = await res.json();
    setOrders(data);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Orders</h1>

      <div className="overflow-x-auto">
        <table className="w-full text-sm bg-white rounded-lg border">
          <thead>
            <tr className="border-b bg-zinc-50">
              <th className="text-left p-3">Order ID</th>
              <th className="text-left p-3">Buyer</th>
              <th className="text-left p-3">Items</th>
              <th className="text-left p-3">Total</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Tanggal</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b">
                <td className="p-3 font-mono text-xs">{o.id.slice(0, 12)}...</td>
                <td className="p-3">
                  <div className="font-medium">{o.buyerName || "-"}</div>
                  <div className="text-xs text-zinc-400">{o.buyerPhone || ""}</div>
                </td>
                <td className="p-3">
                  {o.items.map((item) => (
                    <div key={item.id} className="text-xs">
                      {item.product.name} x{item.quantity}
                    </div>
                  ))}
                </td>
                <td className="p-3 font-medium">Rp {o.totalAmount.toLocaleString()}</td>
                <td className="p-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[o.status] || "bg-zinc-100 text-zinc-500"}`}>
                    {o.status}
                  </span>
                </td>
                <td className="p-3 text-xs text-zinc-400">
                  {new Date(o.createdAt).toLocaleDateString("id-ID", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-zinc-400">
                  Belum ada order. Order akan muncul di sini setelah confirm dari ION.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

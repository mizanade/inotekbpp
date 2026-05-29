"use client";

import { useEffect, useState } from "react";

type Merchant = {
  id: string;
  name: string;
};

type Product = {
  id: string;
  merchantId: string;
  name: string;
  shortDesc: string;
  longDesc: string | null;
  sku: string;
  price: number;
  stock: number;
  weightGram: number;
  imageUrl: string;
  status: string;
  ionCatalogId: string | null;
  ionResourceId: string | null;
  ionOfferId: string | null;
  lastPublishedAt: string | null;
  merchant: Merchant;
  createdAt: string;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [form, setForm] = useState({
    merchantId: "",
    name: "",
    shortDesc: "",
    longDesc: "",
    sku: "",
    price: "",
    stock: "",
    weightGram: "500",
    imageUrl: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState<string | null>(null);

  const fetchData = async () => {
    const [pRes, mRes] = await Promise.all([
      fetch("/api/products"),
      fetch("/api/merchants"),
    ]);
    const pData = await pRes.json();
    const mData = await mRes.json();
    setProducts(pData);
    setMerchants(mData);
    if (mData.length > 0 && !form.merchantId) {
      setForm((f) => ({ ...f, merchantId: mData[0].id }));
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: parseInt(form.price),
          stock: parseInt(form.stock),
          weightGram: parseInt(form.weightGram),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Gagal menyimpan produk");
        return;
      }
      setForm({
        merchantId: form.merchantId,
        name: "",
        shortDesc: "",
        longDesc: "",
        sku: "",
        price: "",
        stock: "",
        weightGram: "500",
        imageUrl: "",
      });
      setSuccess("Product created successfully!");
      await fetchData();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkActive = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ACTIVE" }),
    });
    if (res.ok) {
      await fetchData();
    }
  };

  const handlePublish = async (id: string) => {
    setPublishing(id);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/products/${id}/publish`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSuccess("Product published to ION successfully!");
      } else {
        setError(`Publish failed: ${data.response?.message || JSON.stringify(data.response) || data.error}`);
      }
      await fetchData();
    } catch (err: any) {
      setError(err.message || "Publish error");
    } finally {
      setPublishing(null);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Products</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border p-4 mb-6 space-y-3 max-w-lg">
        <h2 className="font-medium text-sm text-zinc-600">Tambah Produk Fashion</h2>

        <select
          className="w-full border rounded px-3 py-2 text-sm"
          value={form.merchantId}
          onChange={(e) => setForm({ ...form, merchantId: e.target.value })}
          required
        >
          <option value="">Pilih Merchant *</option>
          {merchants.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <input
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="Nama Produk *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="Deskripsi Singkat *"
          value={form.shortDesc}
          onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
          required
        />
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="Deskripsi Panjang"
          value={form.longDesc}
          onChange={(e) => setForm({ ...form, longDesc: e.target.value })}
        />
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="SKU * (unique)"
          value={form.sku}
          onChange={(e) => setForm({ ...form, sku: e.target.value })}
          required
        />
        <div className="flex gap-2">
          <input
            className="flex-1 border rounded px-3 py-2 text-sm"
            placeholder="Harga *"
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <input
            className="flex-1 border rounded px-3 py-2 text-sm"
            placeholder="Stok *"
            type="number"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            required
          />
        </div>
        <div className="flex gap-2">
          <input
            className="flex-1 border rounded px-3 py-2 text-sm"
            placeholder="Berat (gram)"
            type="number"
            value={form.weightGram}
            onChange={(e) => setForm({ ...form, weightGram: e.target.value })}
          />
          <input
            className="flex-[2] border rounded px-3 py-2 text-sm"
            placeholder="Image URL *"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            required
          />
        </div>

        {error && <p className="text-red-600 text-sm font-medium bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>}
        {success && <p className="text-green-600 text-sm font-medium bg-green-50 border border-green-200 rounded px-3 py-2">{success}</p>}

        <button
          type="submit"
          disabled={loading}
          className="bg-zinc-900 text-white px-4 py-2 rounded text-sm hover:bg-zinc-700 disabled:opacity-50"
        >
          {loading ? "Menyimpan..." : "Simpan Produk"}
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-sm bg-white rounded-lg border">
          <thead>
            <tr className="border-b bg-zinc-50">
              <th className="text-left p-3">Produk</th>
              <th className="text-left p-3">Merchant</th>
              <th className="text-left p-3">SKU</th>
              <th className="text-left p-3">Harga</th>
              <th className="text-left p-3">Stok</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Published</th>
              <th className="text-left p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="p-3">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-zinc-400">{p.shortDesc}</div>
                </td>
                <td className="p-3">{p.merchant?.name || "-"}</td>
                <td className="p-3 font-mono text-xs">{p.sku}</td>
                <td className="p-3">Rp {p.price.toLocaleString()}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    p.status === "PUBLISHED" ? "bg-green-100 text-green-700" :
                    p.status === "ACTIVE" ? "bg-blue-100 text-blue-700" :
                    p.status === "DRAFT" ? "bg-zinc-100 text-zinc-500" :
                    "bg-red-100 text-red-700"
                  }`}>
                    {p.status}
                  </span>
                </td>
                <td className="p-3 text-xs text-zinc-400">
                  {p.lastPublishedAt ? new Date(p.lastPublishedAt).toLocaleDateString() : "-"}
                </td>
                <td className="p-3 space-x-1">
                  {p.status === "DRAFT" && (
                    <button
                      onClick={() => handleMarkActive(p.id)}
                      className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-500"
                    >
                      Active
                    </button>
                  )}
                  {(p.status === "ACTIVE" || p.status === "DRAFT") && (
                    <button
                      onClick={() => handlePublish(p.id)}
                      disabled={publishing === p.id}
                      className="text-xs bg-green-700 text-white px-2 py-1 rounded hover:bg-green-600 disabled:opacity-50"
                    >
                      {publishing === p.id ? "Publishing..." : "Publish"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-zinc-400">
                  Belum ada produk. Tambah produk baru di atas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

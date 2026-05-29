"use client";

import { useEffect, useState } from "react";

type Merchant = {
  id: string;
  name: string;
  shortDesc: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  status: string;
  createdAt: string;
};

export default function MerchantsPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [form, setForm] = useState({ name: "", shortDesc: "", email: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchMerchants = async () => {
    const res = await fetch("/api/merchants");
    const data = await res.json();
    setMerchants(data);
  };

  useEffect(() => {
    fetchMerchants();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/merchants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(typeof data.error === "string" ? data.error : "Gagal menyimpan merchant");
        return;
      }
      setForm({ name: "", shortDesc: "", email: "", phone: "", address: "" });
      await fetchMerchants();
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Merchants</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border p-4 mb-6 space-y-3 max-w-lg">
        <h2 className="font-medium text-sm text-zinc-600">Tambah Merchant</h2>
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="Nama Merchant *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="Deskripsi Singkat"
          value={form.shortDesc}
          onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
        />
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="No. Telepon"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="Alamat"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />
        {error && <p className="text-red-600 text-sm font-medium bg-red-50 border border-red-200 rounded px-3 py-2">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="bg-zinc-900 text-white px-4 py-2 rounded text-sm hover:bg-zinc-700 disabled:opacity-50"
        >
          {loading ? "Menyimpan..." : "Simpan"}
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-sm bg-white rounded-lg border">
          <thead>
            <tr className="border-b bg-zinc-50">
              <th className="text-left p-3">Name</th>
              <th className="text-left p-3">Deskripsi</th>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Phone</th>
              <th className="text-left p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {merchants.map((m) => (
              <tr key={m.id} className="border-b">
                <td className="p-3 font-medium">{m.name}</td>
                <td className="p-3 text-zinc-500">{m.shortDesc || "-"}</td>
                <td className="p-3">{m.email || "-"}</td>
                <td className="p-3">{m.phone || "-"}</td>
                <td className="p-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${m.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-zinc-100 text-zinc-500"}`}>
                    {m.status}
                  </span>
                </td>
              </tr>
            ))}
            {merchants.length === 0 && (
              <tr>
                <td colSpan={5} className="p-6 text-center text-zinc-400">
                  Belum ada merchant. Tambah merchant baru di atas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

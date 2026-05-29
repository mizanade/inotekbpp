import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "INOTEK BPP Dashboard",
  description: "BPP Dashboard untuk INOTEK Foundation",
};

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Merchants", href: "/merchants" },
  { label: "Products", href: "/products" },
  { label: "Orders", href: "/orders" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex">
        <nav className="w-56 bg-zinc-900 text-zinc-100 flex flex-col p-4 gap-2">
          <div className="text-lg font-bold mb-4 px-2">INOTEK BPP</div>
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-2 py-1.5 rounded hover:bg-zinc-700 transition-colors text-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <main className="flex-1 p-6 bg-zinc-50 min-h-screen">{children}</main>
      </body>
    </html>
  );
}

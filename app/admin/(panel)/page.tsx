import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { count } from "@/lib/admin/db";

export default async function Dashboard() {
  const { token } = await requireAdmin();
  const [products, categories, outOfStock, lowStock, featured] = await Promise.all([
    count(token, "products"),
    count(token, "categories"),
    count(token, "products", "stock_status=eq.out_of_stock"),
    count(token, "products", "stock_status=eq.low_stock"),
    count(token, "products", "is_featured=eq.true"),
  ]);

  const stats = [
    { label: "Products", value: products, href: "/admin/products", tone: "text-silver" },
    { label: "Categories", value: categories, href: "/admin/categories", tone: "text-silver" },
    { label: "On the homepage", value: featured, href: "/admin/products?filter=featured", tone: "text-magenta-soft" },
    { label: "Low stock", value: lowStock, href: "/admin/products?filter=low_stock", tone: "text-[#f2c85a]" },
    { label: "Out of stock", value: outOfStock, href: "/admin/products?filter=out_of_stock", tone: "text-[#ff9aa4]" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="mt-1 text-mist">Changes you save here show on the website straight away.</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary px-5 py-2.5 text-sm">
          + Add a product
        </Link>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="card block rounded-2xl p-5 transition-colors hover:border-magenta/60">
              <span className={`block font-display text-4xl font-bold ${s.tone}`}>{s.value}</span>
              <span className="mt-1 block text-sm text-mist">{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      {featured === 0 ? (
        <p className="card mt-8 rounded-2xl p-5 text-sm text-mist">
          No product is marked <strong className="text-silver">Show on homepage</strong> yet, so the homepage asks
          visitors to message you on WhatsApp instead. Turn it on for 6 to 8 products.
        </p>
      ) : null}
    </>
  );
}

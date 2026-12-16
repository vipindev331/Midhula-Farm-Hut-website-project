import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { db, publicImageUrl, type Product } from "@/lib/admin/db";

type Row = Product & {
  categories: { name_en: string } | null;
  product_images: { storage_path: string; sort_order: number }[];
};

const stockLabel = {
  in_stock: { text: "In stock", tone: "bg-leaf/15 text-[#8fe39b]" },
  low_stock: { text: "Low stock", tone: "bg-[#f2b632]/15 text-[#f2c85a]" },
  out_of_stock: { text: "Out of stock", tone: "bg-[#ff4d5e]/15 text-[#ff9aa4]" },
};

const filters: Record<string, { label: string; query: string }> = {
  featured: { label: "On the homepage", query: "is_featured=eq.true" },
  low_stock: { label: "Low stock", query: "stock_status=eq.low_stock" },
  out_of_stock: { label: "Out of stock", query: "stock_status=eq.out_of_stock" },
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string; deleted?: string; saved?: string; photoErrors?: string }>;
}) {
  const { token } = await requireAdmin();
  const { q = "", filter = "", deleted, saved, photoErrors } = await searchParams;
  const failed = Number(photoErrors) || 0;

  const params = [
    "select=*,categories(name_en),product_images(storage_path,sort_order)",
    "order=created_at.desc",
  ];
  const search = q.replace(/[^\p{L}\p{N} -]/gu, "").trim();
  if (search) params.push(`or=(name_en.ilike.*${encodeURIComponent(search)}*,name_ml.ilike.*${encodeURIComponent(search)}*)`);
  if (filters[filter]) params.push(filters[filter].query);
  const products = await db<Row[]>(token, `products?${params.join("&")}`);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Products</h1>
          <p className="mt-1 text-mist">{products.length} shown</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary px-5 py-2.5 text-sm">
          + Add a product
        </Link>
      </div>

      {deleted ? <p role="status" className="mt-6 rounded-xl bg-leaf/12 px-4 py-2.5 text-sm text-[#8fe39b]">Product deleted.</p> : null}
      {saved ? (
        <p role="status" className="mt-6 rounded-xl bg-leaf/12 px-4 py-2.5 text-sm text-[#8fe39b]">
          {saved === "added" ? "Product added." : "Changes saved."} The website is updated.
        </p>
      ) : null}
      {failed ? (
        <p role="alert" className="mt-3 rounded-xl bg-[#ff4d5e]/12 px-4 py-2.5 text-sm text-[#ff9aa4]">
          {failed === 1 ? "1 photo" : `${failed} photos`} could not be uploaded. Open the product to add {failed === 1 ? "it" : "them"} again.
        </p>
      ) : null}

      <form className="mt-6 flex flex-wrap gap-3" role="search">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by name"
          aria-label="Search by name"
          className="min-w-52 flex-1 rounded-xl border border-line bg-pond px-3.5 py-2.5 text-sm focus:border-magenta-light focus:outline-none"
        />
        <select
          name="filter"
          defaultValue={filter}
          aria-label="Filter"
          className="rounded-xl border border-line bg-pond px-3.5 py-2.5 text-sm"
        >
          <option value="">All products</option>
          {Object.entries(filters).map(([key, f]) => (
            <option key={key} value={key}>
              {f.label}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-xl border border-line px-4 py-2.5 text-sm hover:border-magenta-light">
          Search
        </button>
      </form>

      {products.length === 0 ? (
        <p className="card mt-6 rounded-2xl p-8 text-center text-mist">
          {search || filter ? "No products match." : "No products yet. Add your first fish."}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {products.map((p) => {
            const photo = [...p.product_images].sort((a, b) => a.sort_order - b.sort_order)[0];
            const stock = stockLabel[p.stock_status];
            return (
              <li key={p.id}>
                <Link
                  href={`/admin/products/${p.id}`}
                  className="flex items-center gap-4 bg-surface px-4 py-3 transition-colors hover:bg-surface-2"
                >
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-pond">
                    {photo ? (
                      <Image src={publicImageUrl(photo.storage_path)} alt="" fill sizes="56px" className="object-cover" />
                    ) : (
                      <span className="grid h-full place-items-center text-xs text-mist">No photo</span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-silver">{p.name_en}</span>
                    <span className="block truncate text-sm text-mist">
                      {[p.name_ml, p.categories?.name_en].filter(Boolean).join(" · ") || "No category"}
                    </span>
                  </span>
                  <span className="hidden text-sm text-silver sm:block">
                    {p.price_inr !== null ? `₹${p.price_inr}${p.price_unit ? ` ${p.price_unit}` : ""}` : "—"}
                  </span>
                  <span className={`hidden rounded-full px-2.5 py-1 text-xs sm:block ${stock.tone}`}>{stock.text}</span>
                  {p.is_featured ? (
                    <span className="rounded-full bg-magenta/20 px-2.5 py-1 text-xs text-magenta-soft" title="Shown on the homepage">
                      Homepage
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

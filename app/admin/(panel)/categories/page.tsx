import { deleteCategory, moveCategory, saveCategory } from "@/app/admin/actions";
import { row, rowDelete, rowFields } from "@/components/admin/parts";
import { ConfirmButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { db, type Category } from "@/lib/admin/db";

const input =
  "w-full rounded-xl border border-line bg-pond px-3 py-2 text-sm text-silver focus:border-magenta-light focus:outline-none";

type Row = Category & { products: { count: number }[] };

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { token } = await requireAdmin();
  const { error, ok } = await searchParams;
  const categories = await db<Row[]>(token, "categories?select=*,products(count)&order=sort_order.asc,name_en.asc");

  return (
    <>
      <h1 className="font-display text-3xl font-bold">Categories</h1>
      <p className="mt-1 text-mist">Groups such as Guppy, Swordtail, Fry and Fish food. Use the arrows to set the order.</p>

      {error ? <p role="alert" className="mt-6 rounded-xl bg-[#ff4d5e]/12 px-4 py-2.5 text-sm text-[#ff9aa4]">{error}</p> : null}
      {ok ? <p role="status" className="mt-6 rounded-xl bg-leaf/12 px-4 py-2.5 text-sm text-[#8fe39b]">{ok}</p> : null}

      <form action={saveCategory} className="card mt-8 grid gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <label className="text-sm">
          <span className="mb-1 block text-mist">Name in English *</span>
          <input name="name_en" required placeholder="Guppy" className={input} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-mist">Name in Malayalam</span>
          <input name="name_ml" lang="ml" placeholder="ഗപ്പി" className={input} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-mist">Slug (optional)</span>
          <input name="slug" placeholder="guppy" className={input} />
        </label>
        <button type="submit" className="btn btn-primary px-5 py-2.5 text-sm">
          Add category
        </button>
      </form>

      {categories.length === 0 ? (
        <p className="card mt-6 rounded-2xl p-8 text-center text-mist">No categories yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {categories.map((c, i) => (
            <li key={c.id} className={row}>
              <div className="flex gap-1 lg:flex-col">
                <form action={moveCategory.bind(null, c.id, "up")}>
                  <button type="submit" disabled={i === 0} aria-label={`Move ${c.name_en} up`} className="grid h-8 w-8 place-items-center rounded-lg border border-line text-mist hover:text-silver disabled:opacity-30">
                    ↑
                  </button>
                </form>
                <form action={moveCategory.bind(null, c.id, "down")}>
                  <button type="submit" disabled={i === categories.length - 1} aria-label={`Move ${c.name_en} down`} className="grid h-8 w-8 place-items-center rounded-lg border border-line text-mist hover:text-silver disabled:opacity-30">
                    ↓
                  </button>
                </form>
              </div>
              <form action={saveCategory} className={`${rowFields} sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end`}>
                <input type="hidden" name="id" value={c.id} />
                <label className="text-sm">
                  <span className="mb-1 block text-mist">English</span>
                  <input name="name_en" required defaultValue={c.name_en} className={input} />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-mist">Malayalam</span>
                  <input name="name_ml" lang="ml" defaultValue={c.name_ml ?? ""} className={input} />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block text-mist">Slug</span>
                  <input name="slug" defaultValue={c.slug} className={input} />
                </label>
                <button type="submit" className="rounded-xl border border-line px-4 py-2 text-sm hover:border-magenta-light">
                  Save
                </button>
              </form>
              <div className={rowDelete}>
                <span className="text-xs text-mist">{c.products[0]?.count ?? 0} products</span>
                <form action={deleteCategory.bind(null, c.id)}>
                  <ConfirmButton
                    message={`Delete the category "${c.name_en}"? Its products are kept, without a category.`}
                    className="rounded-xl border border-[#ff4d5e]/40 px-3 py-2 text-sm text-[#ff9aa4] hover:bg-[#ff4d5e]/10"
                  >
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

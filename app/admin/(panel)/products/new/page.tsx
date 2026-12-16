import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";
import { db, type Category } from "@/lib/admin/db";

export default async function NewProductPage() {
  const { token } = await requireAdmin();
  const categories = await db<Category[]>(token, "categories?select=*&order=sort_order.asc,name_en.asc");
  return (
    <>
      <Link href="/admin/products" className="text-sm text-mist hover:text-silver">
        ← Products
      </Link>
      <h1 className="mt-2 font-display text-3xl font-bold">Add a product</h1>
      <p className="mt-1 text-mist">Fill in the details, choose photos, then save. You go back to the product list when it is done.</p>
      <div className="mt-8">
        <ProductForm categories={categories} />
      </div>
    </>
  );
}

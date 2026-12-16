import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/admin/actions";
import { ImageManager } from "@/components/admin/ImageManager";
import { ProductForm } from "@/components/admin/ProductForm";
import { ConfirmButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { db, publicImageUrl, uuid, type Category, type Product, type ProductImage } from "@/lib/admin/db";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; error?: string }>;
}) {
  const { token } = await requireAdmin();
  const { id } = await params;
  const { created, error } = await searchParams;
  let productId: string;
  try {
    productId = uuid(id);
  } catch {
    notFound();
  }

  const [[product], categories, images] = await Promise.all([
    db<Product[]>(token, `products?select=*&id=eq.${productId}`),
    db<Category[]>(token, "categories?select=*&order=sort_order.asc,name_en.asc"),
    db<ProductImage[]>(token, `product_images?select=*&product_id=eq.${productId}&order=sort_order.asc`),
  ]);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin/products" className="text-sm text-mist hover:text-silver">
        ← Products
      </Link>
      <h1 className="mt-2 font-display text-3xl font-bold">{product.name_en}</h1>
      {created ? (
        <p className="mt-4 rounded-xl bg-leaf/12 px-4 py-2.5 text-sm text-[#8fe39b]">Product added. Now add its photos below.</p>
      ) : null}
      {error ? <p className="mt-4 rounded-xl bg-[#ff4d5e]/12 px-4 py-2.5 text-sm text-[#ff9aa4]">{error}</p> : null}

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <ProductForm categories={categories} product={product} />
        <section aria-labelledby="photos">
          <h2 id="photos" className="font-display text-xl font-semibold">
            Photos
          </h2>
          <p className="mt-1 text-sm text-mist">The first photo is shown on the homepage. Drag to reorder.</p>
          <ImageManager
            productId={product.id}
            images={images.map((i) => ({ id: i.id, url: publicImageUrl(i.storage_path) }))}
          />
        </section>
      </div>

      <form action={deleteProduct.bind(null, product.id)} className="mt-14 border-t border-line pt-6">
        <ConfirmButton
          message={`Delete "${product.name_en}" and all its photos? This cannot be undone.`}
          className="rounded-full border border-[#ff4d5e]/50 px-4 py-2 text-sm text-[#ff9aa4] hover:bg-[#ff4d5e]/10"
        >
          Delete this product
        </ConfirmButton>
      </form>
    </>
  );
}

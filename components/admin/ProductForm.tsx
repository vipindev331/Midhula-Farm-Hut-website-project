"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useState } from "react";
import { saveProduct, uploadImage, type FormState } from "@/app/admin/actions";
import type { Category, Product } from "@/lib/admin/db";
import { resizePhoto } from "@/lib/admin/resize";
import { NewPhotos } from "./NewPhotos";
import { Field, Notice, Select, SubmitButton, TextArea } from "./ui";

const units = ["per pair", "per piece", "per trio", "per pack", "per batch"];

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function ProductForm({ categories, product }: { categories: Category[]; product?: Product }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<File[]>([]);
  const [progress, setProgress] = useState("");

  // Save the details, upload any photos chosen here, then open the product list.
  const [state, action, pending] = useActionState(async (prev: FormState, form: FormData): Promise<FormState> => {
    const saved = await saveProduct(prev, form);
    if (!saved?.id) return saved;

    let failed = 0;
    for (const [i, file] of photos.entries()) {
      setProgress(`Uploading photo ${i + 1} of ${photos.length}…`);
      try {
        const data = new FormData();
        data.set("productId", saved.id);
        data.set("file", await resizePhoto(file), file.name.replace(/\.[^.]+$/, ".webp"));
        if ((await uploadImage(data))?.error) failed++;
      } catch {
        failed++;
      }
    }
    setProgress("Opening the product list…");
    const params = new URLSearchParams({ saved: product ? "updated" : "added" });
    if (failed) params.set("photoErrors", String(failed));
    router.push(`/admin/products?${params}`);
    return { ok: "Saved." };
  }, undefined);
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(product));

  return (
    <form
      // submitted by hand so the fields keep what was typed if saving fails
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setProgress(photos.length ? "Saving the details…" : "Saving…");
        startTransition(() => action(data));
      }}
      className="space-y-5"
    >
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Name in English *"
          name="name_en"
          required
          defaultValue={product?.name_en}
          placeholder="Red Dragon Guppy"
          onChange={(e) => {
            if (!slugEdited) setSlug(slugify(e.target.value));
          }}
        />
        <Field
          label="Name in Malayalam"
          name="name_ml"
          lang="ml"
          defaultValue={product?.name_ml ?? ""}
          placeholder="റെഡ് ഡ്രാഗൺ ഗപ്പി"
        />
      </div>

      <Field
        label="Web address (slug)"
        name="slug"
        value={slug}
        onChange={(e) => {
          setSlugEdited(true);
          setSlug(e.target.value);
        }}
        hint="Made from the English name. Used in links later, e.g. /products/red-dragon-guppy"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="Category" name="category_id" defaultValue={product?.category_id ?? ""}>
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_en}
            </option>
          ))}
        </Select>
        <Select label="Stock" name="stock_status" defaultValue={product?.stock_status ?? "in_stock"}>
          <option value="in_stock">In stock</option>
          <option value="low_stock">Low stock</option>
          <option value="out_of_stock">Out of stock</option>
        </Select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Price (₹)"
          name="price_inr"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          defaultValue={product?.price_inr ?? ""}
          hint="Leave empty to show “Message for price”"
        />
        <Field
          label="Price is"
          name="price_unit"
          list="price-units"
          defaultValue={product?.price_unit ?? "per pair"}
          placeholder="per pair"
        />
        <datalist id="price-units">
          {units.map((u) => (
            <option key={u} value={u} />
          ))}
        </datalist>
      </div>

      <TextArea label="Description in English" name="description_en" defaultValue={product?.description_en ?? ""} />
      <TextArea label="Description in Malayalam" name="description_ml" lang="ml" defaultValue={product?.description_ml ?? ""} />

      <label className="card flex cursor-pointer items-center justify-between gap-4 rounded-2xl px-4 py-3.5">
        <span>
          <span className="block text-sm font-medium text-silver">Show on homepage</span>
          <span className="block text-xs text-mist">Featured products section. Choose 6 to 8 products.</span>
        </span>
        <input
          type="checkbox"
          name="is_featured"
          defaultChecked={product?.is_featured ?? false}
          className="h-5 w-5 accent-[#d6338f]"
        />
      </label>

      {product ? null : <NewPhotos files={photos} onChange={setPhotos} />}

      {pending && progress ? <p role="status" className="text-sm text-mist">{progress}</p> : <Notice state={state?.error ? state : undefined} />}
      <SubmitButton pending={pending}>{product ? "Save changes" : "Save product"}</SubmitButton>
    </form>
  );
}

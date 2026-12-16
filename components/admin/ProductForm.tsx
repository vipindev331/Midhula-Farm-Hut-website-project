"use client";

import { useActionState, useState } from "react";
import { saveProduct } from "@/app/admin/actions";
import type { Category, Product } from "@/lib/admin/db";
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
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(product));

  return (
    <form action={action} className="space-y-5">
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
          <span className="block text-xs text-mist">Featured fish section. Choose 6 to 8 products.</span>
        </span>
        <input
          type="checkbox"
          name="is_featured"
          defaultChecked={product?.is_featured ?? false}
          className="h-5 w-5 accent-[#d6338f]"
        />
      </label>

      <Notice state={state} />
      <SubmitButton pending={pending}>{product ? "Save changes" : "Save and add photos"}</SubmitButton>
    </form>
  );
}

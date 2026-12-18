import { categoryArt, type Fish } from "@/content/fish";
import { productImageUrl, selectRows, supabaseConfigured } from "./supabase";

type Row = {
  slug: string;
  name_en: string;
  name_ml: string | null;
  price_inr: number | null;
  price_unit: string | null;
  stock_status: Fish["stock"];
  categories: { slug: string; name_en: string; name_ml: string | null } | null;
  product_images: { storage_path: string; sort_order: number }[];
};

const CARD_FIELDS =
  "slug,name_en,name_ml,price_inr,price_unit,stock_status,categories(slug,name_en,name_ml),product_images(storage_path,sort_order)";

const categories: Fish["category"][] = ["guppy", "swordtail", "fry", "food"];

function toFish(row: Row): Fish {
  const slug = row.categories?.slug ?? "";
  const category = categories.find((c) => slug.startsWith(c)) ?? "guppy";
  const photo = [...row.product_images].sort((a, b) => a.sort_order - b.sort_order)[0];
  return {
    slug: row.slug,
    name: { en: row.name_en, ml: row.name_ml ?? row.name_en },
    category,
    group: row.categories
      ? { slug: row.categories.slug, en: row.categories.name_en, ml: row.categories.name_ml ?? row.categories.name_en }
      : undefined,
    image: photo ? productImageUrl(photo.storage_path) : undefined,
    art: categoryArt[category],
    price: row.price_inr !== null ? { amount: Number(row.price_inr), unit: row.price_unit ?? undefined } : undefined,
    stock: row.stock_status,
  };
}

/**
 * Featured fish for the homepage: products marked "Show on homepage" in the
 * admin panel. Empty when there are none yet or Supabase cannot be reached;
 * the section then shows a "message us" note instead.
 */
export async function getFeaturedFish(): Promise<Fish[]> {
  if (!supabaseConfigured) return [];
  try {
    const rows = await selectRows<Row>(
      "products",
      new URLSearchParams({
        select: CARD_FIELDS,
        is_featured: "eq.true",
        // the homepage highlights only what can be ordered now
        stock_status: "neq.out_of_stock",
        order: "created_at.asc",
        limit: "8",
      }).toString(),
    );
    return rows.map(toFish);
  } catch (error) {
    console.error("Featured fish not loaded from Supabase.", error);
    return [];
  }
}

export type ProductDetail = Fish & {
  id: string;
  categoryName?: { en: string; ml: string };
  description: { en: string | null; ml: string | null };
  images: { url: string; alt: string }[];
};

type DetailRow = Omit<Row, "product_images"> & {
  id: string;
  description_en: string | null;
  description_ml: string | null;
  product_images: { storage_path: string; sort_order: number; alt_text: string | null }[];
};

/** One product with all its details and photos, for /products/[slug]. */
export async function getProduct(slug: string): Promise<ProductDetail | null> {
  if (!supabaseConfigured || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  try {
    const [row] = await selectRows<DetailRow>(
      "products",
      new URLSearchParams({
        select:
          "id,slug,name_en,name_ml,price_inr,price_unit,stock_status,description_en,description_ml,categories(slug,name_en,name_ml),product_images(storage_path,sort_order,alt_text)",
        slug: `eq.${slug}`,
        limit: "1",
      }).toString(),
    );
    if (!row) return null;
    const images = [...row.product_images]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((i) => ({ url: productImageUrl(i.storage_path), alt: i.alt_text || row.name_en }));
    return {
      ...toFish(row),
      id: row.id,
      categoryName: row.categories
        ? { en: row.categories.name_en, ml: row.categories.name_ml ?? row.categories.name_en }
        : undefined,
      description: { en: row.description_en, ml: row.description_ml },
      images,
    };
  } catch (error) {
    console.error("Product not loaded from Supabase.", error);
    return null;
  }
}

export type Group = { slug: string; en: string; ml: string };

/** Every product and the categories, for the /products page. */
export async function getCatalog(): Promise<{ fish: Fish[]; groups: Group[] }> {
  if (!supabaseConfigured) return { fish: [], groups: [] };
  try {
    const [rows, cats] = await Promise.all([
      selectRows<Row>("products", new URLSearchParams({ select: CARD_FIELDS, order: "name_en.asc" }).toString()),
      selectRows<{ slug: string; name_en: string; name_ml: string | null }>(
        "categories",
        new URLSearchParams({ select: "slug,name_en,name_ml", order: "sort_order.asc,name_en.asc" }).toString(),
      ),
    ]);
    const fish = rows.map(toFish);
    // only categories that have products, in the admin's order
    const used = new Set(fish.map((f) => f.group?.slug));
    const groups = cats.filter((c) => used.has(c.slug)).map((c) => ({ slug: c.slug, en: c.name_en, ml: c.name_ml ?? c.name_en }));
    return { fish, groups };
  } catch (error) {
    console.error("Catalog not loaded from Supabase.", error);
    return { fish: [], groups: [] };
  }
}

/** Product addresses for the sitemap. */
export async function getProductSlugs(): Promise<string[]> {
  if (!supabaseConfigured) return [];
  try {
    const rows = await selectRows<{ slug: string }>("products", "select=slug");
    return rows.map((r) => r.slug);
  } catch {
    return [];
  }
}

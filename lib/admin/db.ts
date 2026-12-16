// Admin access to the database and storage with the signed-in user's token.
// Row-level security in Supabase decides what the token may do.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
export const BUCKET = "product-images";

export class DbError extends Error {
  constructor(
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Throws unless the value is a UUID, so it is safe inside a query string. */
export function uuid(value: unknown): string {
  if (typeof value !== "string" || !UUID.test(value)) throw new DbError("Invalid id");
  return value;
}

function headers(token: string, extra: Record<string, string> = {}) {
  return { apikey: key, Authorization: `Bearer ${token}`, ...extra };
}

/** Calls the REST API: db(token, "products?select=*", { method, body }). */
export async function db<T = unknown>(
  token: string,
  path: string,
  init: { method?: string; body?: unknown; prefer?: string } = {},
): Promise<T> {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    method: init.method ?? "GET",
    headers: headers(token, {
      "Content-Type": "application/json",
      ...(init.prefer ? { Prefer: init.prefer } : {}),
    }),
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new DbError(err.message || `Database error (${res.status})`, err.code);
  }
  // inserts and updates without "return=representation" answer with an empty body
  const body = await res.text();
  return (body ? JSON.parse(body) : null) as T;
}

/** Number of rows matching a filter, e.g. count(token, "products", "stock_status=eq.out_of_stock"). */
export async function count(token: string, table: string, filter = ""): Promise<number> {
  const res = await fetch(`${url}/rest/v1/${table}?select=id&limit=1${filter ? `&${filter}` : ""}`, {
    headers: headers(token, { Prefer: "count=exact" }),
    cache: "no-store",
  });
  if (!res.ok) throw new DbError(`Count failed (${res.status})`);
  return Number(res.headers.get("content-range")?.split("/")[1] ?? 0);
}

export async function storageUpload(token: string, path: string, file: Blob) {
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: headers(token, { "Content-Type": file.type || "application/octet-stream", "x-upsert": "false" }),
    body: file,
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new DbError(err.message || `Upload failed (${res.status})`);
  }
}

export async function storageRemove(token: string, paths: string[]) {
  if (!paths.length) return;
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}`, {
    method: "DELETE",
    headers: headers(token, { "Content-Type": "application/json" }),
    body: JSON.stringify({ prefixes: paths }),
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new DbError(err.message || `Could not delete the photo (${res.status})`);
  }
}

export function publicImageUrl(path: string) {
  return `${url}/storage/v1/object/public/${BUCKET}/${path}`;
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export type Category = {
  id: string;
  name_en: string;
  name_ml: string | null;
  slug: string;
  image_path: string | null;
  sort_order: number;
};

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export type Product = {
  id: string;
  category_id: string | null;
  name_en: string;
  name_ml: string | null;
  slug: string;
  description_en: string | null;
  description_ml: string | null;
  price_inr: number | null;
  price_unit: string | null;
  stock_status: StockStatus;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductImage = {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
};

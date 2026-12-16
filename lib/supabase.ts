// Read-only access to Supabase through its REST API, with the publishable
// key. Row-level security lets it read the shop tables and nothing else.
// Plain fetch keeps the homepage free of extra libraries; the admin panel
// (phase 2) can add @supabase/supabase-js for login and uploads.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigured = Boolean(url && key);

/**
 * GET a table through the Supabase REST API (PostgREST query syntax).
 * Cached by Next.js and refreshed at most once every `revalidate` seconds.
 */
export async function selectRows<T>(table: string, query: string, revalidate = 60): Promise<T[]> {
  if (!url || !key) throw new Error("Supabase is not configured");
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    next: { revalidate, tags: ["shop"] }, // admin changes refresh the "shop" tag
  });
  if (!res.ok) throw new Error(`Supabase ${table}: HTTP ${res.status} ${await res.text()}`);
  return (await res.json()) as T[];
}

/** Public URL of a file in the product-images bucket. */
export function productImageUrl(path: string): string {
  return `${url}/storage/v1/object/public/product-images/${path}`;
}

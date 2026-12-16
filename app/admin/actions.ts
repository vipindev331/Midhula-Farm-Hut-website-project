"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clearSessionCookies, requireAdmin, setSessionCookies, verifyAdmin } from "@/lib/admin/auth";
import {
  db,
  DbError,
  slugify,
  storageRemove,
  storageUpload,
  uuid,
  type Category,
  type Product,
  type ProductImage,
  type StockStatus,
} from "@/lib/admin/db";
import { ACCESS_COOKIE, sendRecoveryEmail, signInWithPassword, signOutToken, updatePassword } from "@/lib/admin/token";
import { siteUrl } from "@/lib/site-url";

export type FormState = { error?: string; ok?: string; email?: string; id?: string } | undefined;

/** Refresh every page of the website (and the admin pages) after a change. */
function publish() {
  updateTag("shop");
  revalidatePath("/", "layout");
}

function text(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function friendly(error: unknown) {
  if (error instanceof DbError) {
    if (error.code === "23505") return "That web address (slug) is already used. Choose another.";
    if (error.code === "42501") return "You do not have permission to do that. Sign in again as the admin.";
    return error.message;
  }
  console.error("Admin action failed:", error); // shows in the terminal running the server
  return "Something went wrong. Please try again.";
}

// ---------------------------------------------------------------------------
// Login and logout
// ---------------------------------------------------------------------------

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", email };

  const session = await signInWithPassword(email, password);
  if ("error" in session) {
    return { error: session.error === "Invalid login credentials" ? "Wrong email or password." : session.error, email };
  }
  if (!(await verifyAdmin(session.access_token))) {
    await signOutToken(session.access_token);
    return { error: "This account is not an admin.", email };
  }
  await setSessionCookies(session);

  const next = text(form, "next");
  redirect(next.startsWith("/admin") && !next.startsWith("/admin/login") ? next : "/admin");
}

export async function logout() {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (token) await signOutToken(token);
  await clearSessionCookies();
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Forgotten password
// ---------------------------------------------------------------------------

/** Emails a reset link that opens /admin/reset-password. */
export async function forgotPassword(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter your email address.", email };
  const sent = await sendRecoveryEmail(email, `${siteUrl}/admin/reset-password`);
  if (sent.error && /rate|seconds|too many/i.test(sent.error)) {
    return { error: "Too many emails were sent. Wait a minute and try again.", email };
  }
  // same answer whether or not the account exists
  return { ok: "If this email has an account, a reset link is on its way. Check your inbox and spam folder.", email };
}

/** Sets the new password using the access token from the reset link. */
export async function resetPassword(_: FormState, form: FormData): Promise<FormState> {
  const token = String(form.get("access_token") ?? "");
  const password = String(form.get("password") ?? "");
  if (!token) return { error: "This reset link is not valid. Ask for a new one." };
  if (password.length < 8) return { error: "Use at least 8 characters." };
  if (password !== form.get("confirm")) return { error: "The two passwords do not match." };

  const result = await updatePassword(token, password);
  if (result.error) {
    if (/expired|invalid|jwt/i.test(result.error)) return { error: "This reset link has expired. Ask for a new one." };
    if (/different from the old/i.test(result.error)) return { error: "Choose a password different from the old one." };
    return { error: result.error };
  }
  redirect("/admin/login?reset=1");
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

const STOCK: StockStatus[] = ["in_stock", "low_stock", "out_of_stock"];

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  const { token } = await requireAdmin();
  const id = text(form, "id");

  const name_en = text(form, "name_en");
  if (!name_en) return { error: "Enter the English name." };
  const slug = slugify(text(form, "slug") || name_en);
  if (!slug) return { error: "Enter a web address (slug) using English letters or numbers." };

  const priceText = text(form, "price_inr");
  const price = priceText === "" ? null : Number(priceText);
  if (price !== null && (!Number.isFinite(price) || price < 0)) return { error: "Enter the price as a number." };

  const stock = text(form, "stock_status") as StockStatus;
  const category = text(form, "category_id");

  const row = {
    name_en,
    name_ml: text(form, "name_ml") || null,
    slug,
    category_id: category ? uuid(category) : null,
    price_inr: price,
    price_unit: text(form, "price_unit") || null,
    stock_status: STOCK.includes(stock) ? stock : "in_stock",
    is_featured: form.get("is_featured") === "on",
    description_en: text(form, "description_en") || null,
    description_ml: text(form, "description_ml") || null,
  };

  let newId: string | undefined;
  try {
    if (id) {
      await db(token, `products?id=eq.${uuid(id)}`, {
        method: "PATCH",
        body: { ...row, updated_at: new Date().toISOString() },
      });
    } else {
      const [created] = await db<Product[]>(token, "products", {
        method: "POST",
        body: row,
        prefer: "return=representation",
      });
      newId = created.id;
    }
  } catch (error) {
    return { error: friendly(error) };
  }

  publish();
  // the form uploads any new photos with this id, then opens the product list
  return { ok: "Saved.", id: newId ?? id };
}

export async function deleteProduct(id: string) {
  const { token } = await requireAdmin();
  const productId = uuid(id);
  try {
    const images = await db<ProductImage[]>(token, `product_images?select=storage_path&product_id=eq.${productId}`);
    await storageRemove(
      token,
      images.map((i) => i.storage_path),
    );
    await db(token, `products?id=eq.${productId}`, { method: "DELETE" });
  } catch (error) {
    redirect(`/admin/products/${productId}?error=${encodeURIComponent(friendly(error))}`);
  }
  publish();
  redirect("/admin/products?deleted=1");
}

// ---------------------------------------------------------------------------
// Product photos
// ---------------------------------------------------------------------------

const ALLOWED = ["image/webp", "image/jpeg", "image/png"];

export async function uploadImage(form: FormData): Promise<FormState> {
  const { token } = await requireAdmin();
  try {
    const productId = uuid(form.get("productId"));
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) return { error: "No photo received." };
    if (!ALLOWED.includes(file.type)) return { error: "Use a JPG, PNG or WebP photo." };
    if (file.size > 3.5 * 1024 * 1024) return { error: "That photo is too large." };

    const ext = file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : "webp";
    const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "photo";
    const path = `products/${productId}/${Date.now()}-${base}.${ext}`;

    const [product] = await db<Pick<Product, "name_en">[]>(token, `products?select=name_en&id=eq.${productId}`);
    if (!product) return { error: "Product not found." };
    const existing = await db<ProductImage[]>(
      token,
      `product_images?select=sort_order&product_id=eq.${productId}&order=sort_order.desc&limit=1`,
    );

    await storageUpload(token, path, file);
    await db(token, "product_images", {
      method: "POST",
      body: {
        product_id: productId,
        storage_path: path,
        alt_text: product.name_en,
        sort_order: existing.length ? existing[0].sort_order + 1 : 0,
      },
    });
  } catch (error) {
    return { error: friendly(error) };
  }
  publish();
  return { ok: "Photo added." };
}

export async function deleteImage(imageId: string): Promise<FormState> {
  const { token } = await requireAdmin();
  try {
    const id = uuid(imageId);
    const [image] = await db<ProductImage[]>(token, `product_images?select=storage_path&id=eq.${id}`);
    if (image) await storageRemove(token, [image.storage_path]);
    await db(token, `product_images?id=eq.${id}`, { method: "DELETE" });
  } catch (error) {
    return { error: friendly(error) };
  }
  publish();
  return { ok: "Photo deleted." };
}

/** Saves a new photo order; the first photo is the one shown on the homepage. */
export async function reorderImages(ids: string[]): Promise<FormState> {
  const { token } = await requireAdmin();
  try {
    await Promise.all(
      ids.map((id, index) =>
        db(token, `product_images?id=eq.${uuid(id)}`, { method: "PATCH", body: { sort_order: index } }),
      ),
    );
  } catch (error) {
    return { error: friendly(error) };
  }
  publish();
  return { ok: "Order saved." };
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

function backToCategories(message: { error?: string; ok?: string }): never {
  const params = new URLSearchParams(message as Record<string, string>);
  redirect(`/admin/categories?${params}`);
}

export async function saveCategory(form: FormData) {
  const { token } = await requireAdmin();
  const id = text(form, "id");
  const name_en = text(form, "name_en");
  if (!name_en) backToCategories({ error: "Enter the English name." });
  const slug = slugify(text(form, "slug") || name_en);
  const row = { name_en, name_ml: text(form, "name_ml") || null, slug };

  try {
    if (id) {
      await db(token, `categories?id=eq.${uuid(id)}`, { method: "PATCH", body: row });
    } else {
      const last = await db<Category[]>(token, "categories?select=sort_order&order=sort_order.desc&limit=1");
      await db(token, "categories", {
        method: "POST",
        body: { ...row, sort_order: last.length ? last[0].sort_order + 1 : 0 },
      });
    }
  } catch (error) {
    backToCategories({ error: friendly(error) });
  }
  publish();
  backToCategories({ ok: id ? "Category saved." : "Category added." });
}

export async function deleteCategory(id: string) {
  const { token } = await requireAdmin();
  try {
    // products in this category are kept, without a category
    await db(token, `categories?id=eq.${uuid(id)}`, { method: "DELETE" });
  } catch (error) {
    backToCategories({ error: friendly(error) });
  }
  publish();
  backToCategories({ ok: "Category deleted." });
}

export async function moveCategory(id: string, direction: "up" | "down") {
  const { token } = await requireAdmin();
  try {
    const list = await db<Category[]>(token, "categories?select=id,sort_order&order=sort_order.asc,name_en.asc");
    const from = list.findIndex((c) => c.id === uuid(id));
    const to = direction === "up" ? from - 1 : from + 1;
    if (from >= 0 && to >= 0 && to < list.length) {
      [list[from], list[to]] = [list[to], list[from]];
      await Promise.all(
        list.map((c, index) =>
          c.sort_order === index
            ? null
            : db(token, `categories?id=eq.${c.id}`, { method: "PATCH", body: { sort_order: index } }),
        ),
      );
    }
  } catch (error) {
    backToCategories({ error: friendly(error) });
  }
  publish();
  redirect("/admin/categories");
}

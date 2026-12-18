"use server";

// Admin actions for Site details, Instagram, YouTube and Follow us.
// Each form posts here, then returns to its page with a message.

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { socialPlatforms, type SocialPlatform } from "@/content/site";
import { requireAdmin } from "@/lib/admin/auth";
import { count, db, DbError, slugify, storageRemove, storageUpload, uuid } from "@/lib/admin/db";
import { MAX_FARM_PHOTOS, MAX_INSTAGRAM_POSTS, MAX_VIDEOS } from "@/lib/admin/limits";

/** Refresh every page of the website after a change. */
function publish() {
  updateTag("shop");
  revalidatePath("/", "layout");
}

/** A message for the admin; thrown by the checks below. */
class Invalid extends Error {}

function text(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function link(value: string, label: string, required = false) {
  if (!value) {
    if (required) throw new Invalid(`Enter the ${label}.`);
    return "";
  }
  const withScheme = /^[a-z]+:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    return url.toString();
  } catch {
    throw new Invalid(`The ${label} is not a valid web address.`);
  }
}

function message(error: unknown) {
  if (error instanceof Invalid) return error.message;
  if (error instanceof DbError) {
    if (/farm_photos/.test(error.message) && (error.code === "42P01" || /does not exist|schema cache/i.test(error.message))) {
      return "The database is missing the farm photos table. Run supabase/migrations/0006_farm_photos.sql in the Supabase SQL Editor.";
    }
    if (error.code === "42P01" || /does not exist|schema cache/i.test(error.message)) {
      return "The database is missing the new tables. Run supabase/migrations/0004_site_content.sql in the Supabase SQL Editor.";
    }
    if (error.code === "42501") return "You do not have permission to do that. Sign in again as the admin.";
    return error.message;
  }
  console.error("Admin action failed:", error);
  return "Something went wrong. Please try again.";
}

function back(path: string, result: { ok?: string; error?: string }): never {
  redirect(`${path}?${new URLSearchParams(result as Record<string, string>)}`);
}

/** Runs a change, then returns to the page with "ok" or the error. */
async function run(path: string, ok: string, change: (token: string) => Promise<void>): Promise<never> {
  const { token } = await requireAdmin();
  try {
    await change(token);
  } catch (error) {
    back(path, { error: message(error) });
  }
  publish();
  back(path, { ok });
}

async function saveSettings(token: string, values: Record<string, string>) {
  await db(token, "site_settings?on_conflict=key", {
    method: "POST",
    body: Object.entries(values).map(([key, value]) => ({ key, value })),
    prefer: "resolution=merge-duplicates",
  });
}

/** Swaps a row with its neighbour in a table ordered by sort_order. */
async function move(token: string, table: string, id: string, direction: "up" | "down") {
  const rows = await db<{ id: string; sort_order: number }[]>(
    token,
    `${table}?select=id,sort_order&order=sort_order.asc${table === "social_links" ? "" : ",created_at.asc"}`,
  );
  const from = rows.findIndex((r) => r.id === uuid(id));
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= rows.length) return;
  [rows[from], rows[to]] = [rows[to], rows[from]];
  await Promise.all(
    rows.map((r, index) =>
      r.sort_order === index ? null : db(token, `${table}?id=eq.${r.id}`, { method: "PATCH", body: { sort_order: index } }),
    ),
  );
}

/** Refuses to add a row once a table holds its maximum. */
async function checkLimit(token: string, table: string, max: number, what: string) {
  if ((await count(token, table)) >= max) {
    throw new Invalid(`You can have at most ${max} ${what}. Delete one before adding another.`);
  }
}

async function nextOrder(token: string, table: string) {
  const [last] = await db<{ sort_order: number }[]>(token, `${table}?select=sort_order&order=sort_order.desc&limit=1`);
  return last ? last.sort_order + 1 : 0;
}

// ---------------------------------------------------------------------------
// Site details
// ---------------------------------------------------------------------------

export async function saveSiteDetails(form: FormData) {
  await run("/admin/site", "Site details saved. The website is updated.", async (token) => {
    const name = text(form, "name");
    if (!name) throw new Invalid("Enter the farm name.");
    const number = text(form, "whatsapp_number").replace(/\D/g, "");
    if (number && (number.length < 11 || number.length > 15)) {
      throw new Invalid("Enter the WhatsApp number with the country code, e.g. 919876543210.");
    }
    const email = text(form, "email");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Invalid("The email address is not valid.");
    await saveSettings(token, {
      name,
      tagline: text(form, "tagline"),
      description: text(form, "description"),
      whatsapp_number: number,
      whatsapp_link: link(text(form, "whatsapp_link"), "WhatsApp business link", !number),
      email,
      address: text(form, "address").replace(/\r/g, ""),
      locality: text(form, "locality"),
      region: text(form, "region"),
      postal_code: text(form, "postal_code"),
      map_url: link(text(form, "map_url"), "Google Maps link"),
      directions_url: link(text(form, "directions_url"), "directions link"),
    });
  });
}

// ---------------------------------------------------------------------------
// Instagram
// ---------------------------------------------------------------------------

const IG = "/admin/instagram";

export async function saveInstagramProfile(form: FormData) {
  await run(IG, "Instagram profile saved.", async (token) => {
    const handle = text(form, "instagram_handle");
    await saveSettings(token, {
      instagram_handle: handle && !handle.startsWith("@") ? `@${handle}` : handle,
      instagram_url: link(text(form, "instagram_url"), "Instagram profile link", true),
    });
  });
}

const PHOTO_TYPES = ["image/webp", "image/jpeg", "image/png"];

/** Uploads the form's photo, if any, and returns its storage path. */
async function uploadPhoto(token: string, form: FormData, folder: string) {
  const file = form.get("photo");
  if (!(file instanceof File) || file.size === 0) return null;
  if (!PHOTO_TYPES.includes(file.type)) throw new Invalid("Use a JPG, PNG or WebP photo.");
  if (file.size > 3.5 * 1024 * 1024) throw new Invalid("That photo is too large.");
  const ext = file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : "webp";
  const path = `${folder}/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, "")) || "photo"}.${ext}`;
  await storageUpload(token, path, file);
  return path;
}

const TONE = /^#[0-9a-f]{6}$/i;

export async function saveInstagramPost(form: FormData) {
  const id = text(form, "id");
  await run(IG, id ? "Post saved." : "Post added.", async (token) => {
    const row = {
      url: link(text(form, "url"), "post link", true),
      alt_text: text(form, "alt_text"),
      tone: TONE.test(text(form, "tone")) ? text(form, "tone") : "#a0106e",
    };
    if (!id) await checkLimit(token, "instagram_posts", MAX_INSTAGRAM_POSTS, "Instagram posts");
    const old = id
      ? (await db<{ image_path: string | null }[]>(token, `instagram_posts?select=image_path&id=eq.${uuid(id)}`))[0]
      : undefined;
    const photo = await uploadPhoto(token, form, "instagram");
    const removePhoto = form.get("remove_photo") === "on";
    const image = photo ?? (removePhoto ? null : undefined);

    if (id) {
      await db(token, `instagram_posts?id=eq.${uuid(id)}`, {
        method: "PATCH",
        body: image === undefined ? row : { ...row, image_path: image },
      });
      if (old?.image_path && image !== undefined) await storageRemove(token, [old.image_path]);
    } else {
      await db(token, "instagram_posts", {
        method: "POST",
        body: { ...row, image_path: photo, sort_order: await nextOrder(token, "instagram_posts") },
      });
    }
  });
}

export async function deleteInstagramPost(id: string) {
  await run(IG, "Post deleted.", async (token) => {
    const [post] = await db<{ image_path: string | null }[]>(token, `instagram_posts?select=image_path&id=eq.${uuid(id)}`);
    if (post?.image_path) await storageRemove(token, [post.image_path]);
    await db(token, `instagram_posts?id=eq.${uuid(id)}`, { method: "DELETE" });
  });
}

export async function moveInstagramPost(id: string, direction: "up" | "down") {
  await run(IG, "Order saved.", (token) => move(token, "instagram_posts", id, direction));
}

// ---------------------------------------------------------------------------
// Farm photos
// ---------------------------------------------------------------------------

const FARM = "/admin/farm";

export async function saveFarmPhoto(form: FormData) {
  const id = text(form, "id");
  await run(FARM, id ? "Photo saved." : "Photo added.", async (token) => {
    const alt_text = text(form, "alt_text");
    if (!id) {
      await checkLimit(token, "farm_photos", MAX_FARM_PHOTOS, "farm photos");
      const photo = await uploadPhoto(token, form, "farm");
      if (!photo) throw new Invalid("Choose a photo to add.");
      await db(token, "farm_photos", {
        method: "POST",
        body: { image_path: photo, alt_text, sort_order: await nextOrder(token, "farm_photos") },
      });
      return;
    }
    const [old] = await db<{ image_path: string }[]>(token, `farm_photos?select=image_path&id=eq.${uuid(id)}`);
    const photo = await uploadPhoto(token, form, "farm");
    await db(token, `farm_photos?id=eq.${uuid(id)}`, {
      method: "PATCH",
      body: photo ? { alt_text, image_path: photo } : { alt_text },
    });
    if (photo && old?.image_path) await storageRemove(token, [old.image_path]);
  });
}

export async function deleteFarmPhoto(id: string) {
  await run(FARM, "Photo deleted.", async (token) => {
    const [photo] = await db<{ image_path: string }[]>(token, `farm_photos?select=image_path&id=eq.${uuid(id)}`);
    await db(token, `farm_photos?id=eq.${uuid(id)}`, { method: "DELETE" });
    if (photo?.image_path) await storageRemove(token, [photo.image_path]);
  });
}

export async function moveFarmPhoto(id: string, direction: "up" | "down") {
  await run(FARM, "Order saved.", (token) => move(token, "farm_photos", id, direction));
}

// ---------------------------------------------------------------------------
// YouTube
// ---------------------------------------------------------------------------

const YT = "/admin/youtube";

export async function saveYouTubeChannel(form: FormData) {
  await run(YT, "YouTube channel saved.", async (token) => {
    const handle = text(form, "youtube_handle");
    await saveSettings(token, {
      youtube_handle: handle && !handle.startsWith("@") ? `@${handle}` : handle,
      youtube_url: link(text(form, "youtube_url"), "YouTube channel link", true),
    });
  });
}

/** Accepts a YouTube link (watch, youtu.be, shorts, embed, live) or a bare video id. */
function videoId(value: string) {
  if (!value) return "";
  if (/^[\w-]{11}$/.test(value)) return value;
  const match = value.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);
  if (!match) throw new Invalid("That is not a YouTube video link. Copy the link from the video's Share button.");
  return match[1];
}

export async function saveVideo(form: FormData) {
  const id = text(form, "id");
  await run(YT, id ? "Video saved." : "Video added.", async (token) => {
    const title_en = text(form, "title_en");
    if (!title_en) throw new Invalid("Enter the English title.");
    const row = { youtube_id: videoId(text(form, "video")), title_en, title_ml: text(form, "title_ml") || null };
    if (!id) await checkLimit(token, "videos", MAX_VIDEOS, "videos");
    if (id) await db(token, `videos?id=eq.${uuid(id)}`, { method: "PATCH", body: row });
    else await db(token, "videos", { method: "POST", body: { ...row, sort_order: await nextOrder(token, "videos") } });
  });
}

export async function deleteVideo(id: string) {
  await run(YT, "Video deleted.", (token) => db(token, `videos?id=eq.${uuid(id)}`, { method: "DELETE" }).then(() => {}));
}

export async function moveVideo(id: string, direction: "up" | "down") {
  await run(YT, "Order saved.", (token) => move(token, "videos", id, direction));
}

// ---------------------------------------------------------------------------
// Follow us
// ---------------------------------------------------------------------------

const FOLLOW = "/admin/follow";

export async function saveSocialLink(form: FormData) {
  const id = text(form, "id");
  await run(FOLLOW, id ? "Link saved." : "Link added.", async (token) => {
    const platform = text(form, "platform") as SocialPlatform;
    if (!socialPlatforms.includes(platform)) throw new Invalid("Choose a platform.");
    let url = text(form, "url");
    if (platform === "email") {
      url = url.replace(/^mailto:/i, "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url)) throw new Invalid("Enter a valid email address.");
    } else {
      url = link(url, "link", platform !== "whatsapp");
    }
    const row = { platform, url, label: text(form, "label") || null };
    if (id) await db(token, `social_links?id=eq.${uuid(id)}`, { method: "PATCH", body: row });
    else await db(token, "social_links", { method: "POST", body: { ...row, sort_order: await nextOrder(token, "social_links") } });
  });
}

export async function deleteSocialLink(id: string) {
  await run(FOLLOW, "Link deleted.", (token) => db(token, `social_links?id=eq.${uuid(id)}`, { method: "DELETE" }).then(() => {}));
}

export async function moveSocialLink(id: string, direction: "up" | "down") {
  await run(FOLLOW, "Order saved.", (token) => move(token, "social_links", id, direction));
}

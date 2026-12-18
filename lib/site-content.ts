import { cache } from "react";
import type { InstagramPost } from "@/content/instagram";
import { emptySite, socialPlatforms, type Site, type SocialLink, type SocialPlatform } from "@/content/site";
import type { Video } from "@/content/videos";
import { MAX_FARM_PHOTOS, MAX_INSTAGRAM_POSTS, MAX_VIDEOS } from "./admin/limits";
import { productImageUrl, selectRows, supabaseConfigured } from "./supabase";

export type SiteContent = {
  site: Site;
  instagramPosts: InstagramPost[];
  videos: Video[];
  socials: SocialLink[];
  farmPhotos: FarmPhoto[];
};

/** A photo in the "Our farm" section. */
export type FarmPhoto = { src: string; alt: string };

/** Nothing to show: Supabase is not set up or cannot be reached. */
export const emptyContent: SiteContent = { site: emptySite, instagramPosts: [], videos: [], socials: [], farmPhotos: [] };

/** Builds the site details from site_settings rows; a missing key is blank. */
export function siteFromSettings(rows: { key: string; value: string | null }[]): Site {
  const map = new Map(rows.map((r) => [r.key, (r.value ?? "").trim()]));
  const get = (key: string) => map.get(key) ?? "";
  return {
    name: get("name"),
    tagline: get("tagline"),
    description: get("description"),
    whatsappNumber: get("whatsapp_number").replace(/\D/g, ""),
    whatsappBusinessLink: get("whatsapp_link"),
    email: get("email"),
    address: {
      lines: get("address").split("\n").map((l) => l.trim()).filter(Boolean),
      locality: get("locality"),
      region: get("region"),
      postalCode: get("postal_code"),
    },
    mapUrl: get("map_url"),
    directionsUrl: get("directions_url"),
    instagram: { handle: get("instagram_handle"), url: get("instagram_url") },
    youtube: { handle: get("youtube_handle"), url: get("youtube_url") },
  };
}

/** Loads one part; blank when its table is missing or Supabase cannot be reached. */
async function load<T>(what: string, fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    console.error(`${what} not loaded from Supabase.`, error);
    return fallback;
  }
}

/**
 * Site details, Instagram tiles, videos and "Follow us" links, all from
 * Supabase as edited in the admin panel. Cached like the products and
 * refreshed on every admin save.
 */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  if (!supabaseConfigured) return emptyContent;
  const [site, instagramPosts, videos, socials, farmPhotos] = await Promise.all([
    load(
      "Site details",
      async () => siteFromSettings(await selectRows<{ key: string; value: string | null }>("site_settings", "select=key,value")),
      emptySite,
    ),
    load(
      "Instagram posts",
      async () =>
        (
          await selectRows<{ url: string; image_path: string | null; alt_text: string; tone: string }>(
            "instagram_posts",
            `select=url,image_path,alt_text,tone&order=sort_order.asc,created_at.asc&limit=${MAX_INSTAGRAM_POSTS}`,
          )
        ).map((p) => ({
          href: p.url,
          image: p.image_path ? productImageUrl(p.image_path) : undefined,
          alt: p.alt_text,
          tone: p.tone,
        })),
      [],
    ),
    load(
      "Videos",
      async () =>
        (
          await selectRows<{ youtube_id: string | null; title_en: string; title_ml: string | null }>(
            "videos",
            `select=youtube_id,title_en,title_ml&order=sort_order.asc,created_at.asc&limit=${MAX_VIDEOS}`,
          )
        ).map((v) => ({ id: v.youtube_id ?? "", title: { en: v.title_en, ml: v.title_ml || v.title_en } })),
      [],
    ),
    load(
      "Follow us links",
      async () =>
        (
          await selectRows<{ platform: string; url: string; label: string | null }>(
            "social_links",
            "select=platform,url,label&order=sort_order.asc",
          )
        )
          .filter((s) => (socialPlatforms as readonly string[]).includes(s.platform))
          .map((s) => ({ platform: s.platform as SocialPlatform, url: s.url, label: s.label ?? undefined })),
      [],
    ),
    load(
      "Farm photos",
      async () =>
        (
          await selectRows<{ image_path: string; alt_text: string }>(
            "farm_photos",
            `select=image_path,alt_text&order=sort_order.asc,created_at.asc&limit=${MAX_FARM_PHOTOS}`,
          )
        ).map((p) => ({ src: productImageUrl(p.image_path), alt: p.alt_text })),
      [],
    ),
  ]);
  return { site, instagramPosts, videos, socials, farmPhotos };
});

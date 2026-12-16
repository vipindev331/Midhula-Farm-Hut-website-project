// Types for the site details. The data itself is edited in the admin panel
// (Site details, Instagram, YouTube, Follow us) and loaded from Supabase.

export type Site = {
  name: string;
  tagline: string;
  description: string;
  /** With the country code and no "+", e.g. "91XXXXXXXXXX". Empty = use the business link. */
  whatsappNumber: string;
  /** Used when there is no number; cannot carry pre-filled text. */
  whatsappBusinessLink: string;
  email: string;
  address: { lines: string[]; locality: string; region: string; postalCode: string };
  mapUrl: string;
  directionsUrl: string;
  instagram: { handle: string; url: string };
  youtube: { handle: string; url: string };
};

export const socialPlatforms = [
  "instagram",
  "youtube",
  "facebook",
  "whatsapp",
  "telegram",
  "x",
  "threads",
  "email",
  "website",
] as const;
export type SocialPlatform = (typeof socialPlatforms)[number];

export const platformNames: Record<SocialPlatform, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
  x: "X (Twitter)",
  threads: "Threads",
  email: "Email",
  website: "Website",
};

/** One icon under "Follow us". An empty WhatsApp URL means the site's WhatsApp link. */
export type SocialLink = { platform: SocialPlatform; url: string; label?: string };

/** Blank details, used only when Supabase has none or cannot be reached. */
export const emptySite: Site = {
  name: "",
  tagline: "",
  description: "",
  whatsappNumber: "",
  whatsappBusinessLink: "",
  email: "",
  address: { lines: [], locality: "", region: "", postalCode: "" },
  mapUrl: "",
  directionsUrl: "",
  instagram: { handle: "", url: "" },
  youtube: { handle: "", url: "" },
};

import type { Site } from "@/content/site";

type WhatsAppSite = Pick<Site, "name" | "whatsappNumber" | "whatsappBusinessLink">;

/** Builds the WhatsApp link used by every order button. */
export function whatsappLink(site: WhatsAppSite, message?: string): string {
  if (!site.whatsappNumber) return site.whatsappBusinessLink;
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function enquiryLink(site: WhatsAppSite, fishName: string): string {
  return whatsappLink(site, `Hi ${site.name}, I'd like to know the price and availability of ${fishName}.`);
}

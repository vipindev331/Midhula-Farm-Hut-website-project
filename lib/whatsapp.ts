import type { Site } from "@/content/site";

type WhatsAppSite = Pick<Site, "name" | "whatsappNumber" | "whatsappBusinessLink">;

/** Builds the WhatsApp link used by every order button. */
export function whatsappLink(site: WhatsAppSite, message?: string): string {
  if (!site.whatsappNumber) return site.whatsappBusinessLink;
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** The Enquire message: the product name, then a link to its page on a new line. */
export function enquiryLink(site: WhatsAppSite, productName: string, productUrl?: string): string {
  const message = `Hi ${site.name}, I'd like to know the price and availability of ${productName}.`;
  return whatsappLink(site, productUrl ? `${message}\n${productUrl}` : message);
}

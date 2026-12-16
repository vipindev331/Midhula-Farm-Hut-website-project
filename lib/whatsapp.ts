import { site } from "@/content/site";

/** Builds the WhatsApp link used by every order button. */
export function whatsappLink(message?: string): string {
  if (!site.whatsappNumber) return site.whatsappBusinessLink;
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function enquiryLink(fishName: string): string {
  return whatsappLink(
    `Hi Midhula Farm Hut, I'd like to know the price and availability of ${fishName}.`,
  );
}

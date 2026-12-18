"use client";

import { createContext, useContext, type ReactNode } from "react";
import { emptySite } from "@/content/site";
import type { SiteContent } from "@/lib/site-content";
import type { CartItem } from "@/lib/cart";
import { cartMessage } from "@/lib/cart-message";
import type { DeliveryDetails } from "@/lib/delivery";
import { enquiryLink, whatsappLink } from "@/lib/whatsapp";

const SiteContext = createContext<SiteContent>({ site: emptySite, instagramPosts: [], videos: [], socials: [], farmPhotos: [] });

/** Shares the admin-edited site details with every component on the page. */
const SiteUrlContext = createContext("");

export function SiteProvider({ value, siteUrl, children }: { value: SiteContent; siteUrl: string; children: ReactNode }) {
  return (
    <SiteContext.Provider value={value}>
      <SiteUrlContext.Provider value={siteUrl}>{children}</SiteUrlContext.Provider>
    </SiteContext.Provider>
  );
}

export function useSite() {
  const content = useContext(SiteContext);
  const siteUrl = useContext(SiteUrlContext);
  return {
    ...content,
    whatsappLink: (message?: string) => whatsappLink(content.site, message),
    /** WhatsApp link asking about a product; with its slug, the message includes the product's page. */
    enquiryLink: (name: string, slug?: string) =>
      enquiryLink(content.site, name, slug && siteUrl ? `${siteUrl}/products/${slug}` : undefined),
    /** The cart as a WhatsApp message, and the link that opens it. */
    cartMessage: (items: CartItem[], delivery?: DeliveryDetails) =>
      cartMessage(content.site.name, items, siteUrl, delivery),
    cartLink: (items: CartItem[], delivery?: DeliveryDetails) =>
      whatsappLink(content.site, cartMessage(content.site.name, items, siteUrl, delivery)),
    /** False when only the business link is set: it cannot carry a typed message. */
    canPrefill: Boolean(content.site.whatsappNumber),
  };
}

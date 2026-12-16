"use client";

import { createContext, useContext, type ReactNode } from "react";
import { emptySite } from "@/content/site";
import type { SiteContent } from "@/lib/site-content";
import { enquiryLink, whatsappLink } from "@/lib/whatsapp";

const SiteContext = createContext<SiteContent>({ site: emptySite, instagramPosts: [], videos: [], socials: [] });

/** Shares the admin-edited site details with every component on the page. */
export function SiteProvider({ value, children }: { value: SiteContent; children: ReactNode }) {
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const content = useContext(SiteContext);
  return {
    ...content,
    whatsappLink: (message?: string) => whatsappLink(content.site, message),
    enquiryLink: (name: string) => enquiryLink(content.site, name),
  };
}

import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import { SiteProvider } from "@/components/SiteProvider";
import { getSiteContent } from "@/lib/site-content";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const title = "Midhula Farm Hut · Farm-bred guppies from Thrissur, Kerala";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteContent();
  return {
  metadataBase: new URL(siteUrl),
  title,
  description: site.description,
  keywords: [
    "guppy",
    "guppy online",
    "guppies Kerala",
    "ornamental fish Thrissur",
    "swordtail",
    "fish farm Kerala",
    "Midhula Farm Hut",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: site.name,
    title,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title, description: site.description },
  };
}

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const content = await getSiteContent();
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased">
        <noscript>
          <style>{".reveal{opacity:1;transform:none}"}</style>
        </noscript>
        <SiteProvider value={content}>{children}</SiteProvider>
      </body>
    </html>
  );
}

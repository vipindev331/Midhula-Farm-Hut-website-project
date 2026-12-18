import { FeaturedFish } from "@/components/FeaturedFish";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { HowToOrder } from "@/components/HowToOrder";
import { InstagramGrid } from "@/components/InstagramGrid";
import { Navbar } from "@/components/Navbar";
import { OurStory } from "@/components/OurStory";
import { Reviews } from "@/components/Reviews";
import { TrustStrip } from "@/components/TrustStrip";
import { VisitFarm } from "@/components/VisitFarm";
import { YouTubeSection } from "@/components/YouTubeSection";
import { getFeaturedFish } from "@/lib/products";
import { getSiteContent } from "@/lib/site-content";

// Rebuild the page in the background at most once a minute, so products the
// owner changes in Supabase appear without a redeploy.
export const revalidate = 60;

export default async function Home() {
  const [fish, { site, socials }] = await Promise.all([getFeaturedFish(), getSiteContent()]);

  // Structured data so Google can show the farm as a local business.
  const jsonLd = {
  "@context": "https://schema.org",
  "@type": "PetStore",
  name: site.name,
  slogan: site.tagline,
  description: site.description,
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.lines[0],
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: "IN",
  },
  hasMap: site.mapUrl,
  sameAs: [...new Set([site.instagram.url, site.youtube.url, ...socials.map((s) => s.url)])].filter((u) =>
    u.startsWith("http"),
  ),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main">
        <Hero />
        <TrustStrip />
        <FeaturedFish fish={fish} />
        <OurStory />
        <HowToOrder />
        <InstagramGrid />
        <YouTubeSection />
        <Reviews />
        <VisitFarm />
      </main>
      <Footer year={new Date().getFullYear()} />
    </>
  );
}

import type { Metadata } from "next";
import { FishCatalog } from "@/components/FishCatalog";
import { Footer } from "@/components/Footer";
import { HowToOrder } from "@/components/HowToOrder";
import { Navbar } from "@/components/Navbar";
import { getCatalog } from "@/lib/products";
import { getSiteContent } from "@/lib/site-content";

// Refreshed when the admin saves a change, and at most once a minute otherwise.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteContent();
  return {
  title: `All products · ${site.name}`,
  description:
    "All guppies, swordtails, platies, mollies, fish food and supplies from Midhula Farm Hut, Thrissur. Prices, photos and WhatsApp ordering, with safe courier across India.",
  alternates: { canonical: "/products" },
  };
}

export default async function AllFishPage() {
  const { fish, groups } = await getCatalog();
  return (
    <>
      <Navbar />
      <main id="main" className="pt-20 md:pt-24">
        <FishCatalog fish={fish} groups={groups} />
        <HowToOrder />
      </main>
      <Footer year={new Date().getFullYear()} />
    </>
  );
}

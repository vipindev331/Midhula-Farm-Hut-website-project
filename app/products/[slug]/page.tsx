import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { HowToOrder } from "@/components/HowToOrder";
import { Navbar } from "@/components/Navbar";
import { ProductDetailView } from "@/components/ProductDetail";
import { getProduct } from "@/lib/products";
import { getSiteContent } from "@/lib/site-content";

// Built on first visit, then refreshed when the admin saves a change.
export const revalidate = 60;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [product, { site }] = await Promise.all([getProduct((await params).slug), getSiteContent()]);
  if (!product) return { title: `Product not found · ${site.name}` };
  const title = `${product.name.en} · ${site.name}`;
  const description =
    product.description.en?.slice(0, 160) ||
    `${product.name.en} from ${site.name}, a family fish farm in Thrissur, Kerala. Order on WhatsApp; safe courier across India.`;
  const images = product.images[0] ? [{ url: product.images[0].url, alt: product.name.en }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { type: "website", title, description, url: `/products/${product.slug}`, images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description },
  };
}

const availability = {
  in_stock: "https://schema.org/InStock",
  low_stock: "https://schema.org/LimitedAvailability",
  out_of_stock: "https://schema.org/OutOfStock",
};

export default async function FishPage({ params }: Props) {
  const [product, { site }] = await Promise.all([getProduct((await params).slug), getSiteContent()]);
  if (!product) notFound();

  // Structured data so Google can show the product with its price
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name.en,
    description: product.description.en ?? undefined,
    image: product.images.map((i) => i.url),
    category: product.categoryName?.en,
    brand: { "@type": "Brand", name: site.name },
    ...(product.price
      ? {
          offers: {
            "@type": "Offer",
            price: product.price.amount,
            priceCurrency: "INR",
            availability: availability[product.stock],
            seller: { "@type": "Organization", name: site.name },
          },
        }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main" className="pt-20 md:pt-24">
        <ProductDetailView product={product} />
        <HowToOrder />
      </main>
      <Footer year={new Date().getFullYear()} />
    </>
  );
}

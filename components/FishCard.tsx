"use client";

import Image from "next/image";
import Link from "next/link";
import type { Fish } from "@/content/fish";
import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { AddToCart } from "./AddToCart";
import { FishArt } from "./FishArt";
import { WhatsAppIcon } from "./Icons";

const glow: Record<string, string> = {
  guppy: "rgba(214,51,143,0.22)",
  swordtail: "rgba(255,110,70,0.2)",
  fry: "rgba(47,111,214,0.25)",
  food: "rgba(61,170,79,0.22)",
};

/** A product card: tap opens /products/[slug], Enquire opens WhatsApp. */
export function FishCard({ fish }: { fish: Fish }) {
  const { t, lang } = useLang();
  const { enquiryLink } = useSite();
  // one name only: Malayalam when chosen and filled in, otherwise English
  const mlName = fish.name.ml?.trim();
  const showMl = lang === "ml" && Boolean(mlName);
  const name = showMl ? mlName : fish.name.en;
  const accent = fish.art.kind === "guppy" || fish.art.kind === "swordtail" ? fish.art.tail[1] : undefined;
  return (
    <article className="card group relative flex h-full flex-col overflow-hidden rounded-3xl transition-all duration-500 hover:-translate-y-1 hover:border-magenta/35 hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.6)]">
      <div
        className="relative aspect-[4/3] overflow-hidden"
        style={{
          background: `radial-gradient(70% 70% at 50% 55%, ${accent ? `${accent}40` : glow[fish.category]}, transparent 70%), radial-gradient(120% 100% at 50% 0%, #1a1a24, #0d0d13)`,
        }}
      >
        {fish.image ? (
          <Image
            src={fish.image}
            alt={fish.name.en}
            fill
            sizes="(max-width: 480px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <>
            <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 400 300" aria-hidden>
              <g fill="none" stroke="#7aa7f0" strokeOpacity="0.35">
                <ellipse className="pond-ring" cx="200" cy="230" rx="60" ry="14" />
                <ellipse className="pond-ring" style={{ animationDelay: "-2s" }} cx="200" cy="230" rx="60" ry="14" />
              </g>
            </svg>
            <FishArt
              art={fish.art}
              className="absolute inset-[8%] h-[84%] w-[84%] transition-transform duration-700 group-hover:scale-105"
            />
          </>
        )}
        <span className="absolute top-3 left-3 rounded-full border border-white/10 bg-pond/70 px-3 py-1 text-[0.7rem] font-semibold tracking-wide text-silver backdrop-blur">
          {fish.group ? fish.group[lang] : t.fish.categories[fish.category]}
        </span>
        {fish.stock !== "in_stock" ? (
          // dark, nearly solid pill (like the category label) so it reads on any photo
          <span
            className={`absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full border bg-pond/85 px-3 py-1 text-[0.7rem] font-semibold backdrop-blur ${
              fish.stock === "out_of_stock" ? "border-[#ff4d5e]/60 text-[#ffb3ba]" : "border-[#f2c85a]/60 text-[#f2c85a]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${fish.stock === "out_of_stock" ? "bg-[#ff4d5e]" : "bg-[#f2c85a]"}`}
              aria-hidden
            />
            {fish.stock === "out_of_stock" ? t.fish.outOfStock : t.fish.lowStock}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-5">
        <h3 lang={showMl ? "ml" : "en"} className={`text-lg font-semibold text-silver ${showMl ? "font-ml" : "font-display"}`}>
          {/* the link covers the whole card; the Enquire button sits above it */}
          <Link
            href={`/products/${fish.slug}`}
            className="after:absolute after:inset-0 after:z-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-magenta-light"
          >
            {name}
          </Link>
        </h3>
        <div className="mt-auto pt-4">
          {fish.price ? (
            <p className="flex items-baseline gap-1.5">
              <span className="font-display text-lg font-bold text-silver">
                ₹{new Intl.NumberFormat("en-IN").format(fish.price.amount)}
              </span>
              {fish.price.unit ? <span className="text-xs text-mist">{fish.price.unit}</span> : null}
            </p>
          ) : (
            <p className="text-sm text-mist">{t.fish.price}</p>
          )}
          {/* both sit above the card-wide link */}
          <div className="relative z-10 mt-3 grid grid-cols-2 gap-2">
            <AddToCart fish={fish} className="w-full px-2" />
            <Button
              href={enquiryLink(fish.name.en, fish.slug)}
              size="sm"
              className="w-full px-2 whitespace-nowrap"
              aria-label={`${t.fish.enquire}: ${fish.name.en}`}
            >
              <WhatsAppIcon width={16} height={16} />
              {t.fish.enquire}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

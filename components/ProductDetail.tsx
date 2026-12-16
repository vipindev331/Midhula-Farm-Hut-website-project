"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MAX_QTY } from "@/lib/cart";
import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import type { ProductDetail } from "@/lib/products";
import { Button } from "./Button";
import { AddToCart } from "./AddToCart";
import { FishArt } from "./FishArt";
import { ArrowIcon, TruckIcon, WhatsAppIcon } from "./Icons";

const stockStyle = {
  in_stock: "bg-leaf/15 text-[#8fe39b]",
  low_stock: "bg-[#f2b632]/20 text-[#ffe08a]",
  out_of_stock: "bg-[#ff4d5e]/20 text-[#ffb3ba]",
};

export function ProductDetailView({ product }: { product: ProductDetail }) {
  const { t, lang } = useLang();
  const { enquiryLink } = useSite();
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const photo = product.images[active];
  const description = (lang === "ml" ? product.description.ml || product.description.en : product.description.en || product.description.ml) ?? "";
  const stockText = { in_stock: t.fish.inStock, low_stock: t.fish.lowStock, out_of_stock: t.fish.outOfStock }[product.stock];

  return (
    <section className="relative px-4 py-10 sm:px-6 md:py-14">
      <div className="mx-auto max-w-6xl">
        <Link href="/products" className="inline-flex items-center gap-2 text-sm text-mist hover:text-silver">
          <ArrowIcon width={16} height={16} className="rotate-180" />
          {t.fish.back}
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* gallery */}
          <div>
            <div
              className="card relative aspect-square overflow-hidden rounded-3xl"
              style={{ background: "radial-gradient(70% 70% at 50% 55%, rgba(214,51,143,0.18), transparent 70%), #111118" }}
            >
              {photo ? (
                <Image
                  key={photo.url}
                  src={photo.url}
                  alt={photo.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              ) : (
                <FishArt art={product.art} className="absolute inset-[10%] h-[80%] w-[80%]" />
              )}
            </div>
            {product.images.length > 1 ? (
              <ul className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <li key={img.url} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`Photo ${i + 1} of ${product.images.length}`}
                      aria-current={i === active}
                      className={`relative block h-20 w-20 overflow-hidden rounded-xl border-2 transition-colors ${
                        i === active ? "border-magenta-light" : "border-line hover:border-mist"
                      }`}
                    >
                      <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* details */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              {product.categoryName ? (
                <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-silver">
                  {lang === "ml" ? product.categoryName.ml : product.categoryName.en}
                </span>
              ) : null}
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${stockStyle[product.stock]}`}>{stockText}</span>
            </div>

            <h1 className="mt-4 font-display text-4xl leading-tight font-bold text-balance sm:text-5xl">
              <span className="text-metal">{product.name.en}</span>
            </h1>
            {product.name.ml !== product.name.en ? (
              <p lang="ml" className="mt-2 font-ml text-lg text-mist">
                {product.name.ml}
              </p>
            ) : null}

            <div className="mt-6">
              {product.price ? (
                <p className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold text-silver">
                    ₹{new Intl.NumberFormat("en-IN").format(product.price.amount)}
                  </span>
                  {product.price.unit ? <span className="text-mist">{product.price.unit}</span> : null}
                </p>
              ) : (
                <p className="font-display text-xl font-semibold text-silver">{t.fish.price}</p>
              )}
            </div>

            <div lang={lang} className="mt-6 max-w-prose text-base leading-relaxed whitespace-pre-line text-mist sm:text-lg">
              {description || t.fish.noDescription}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {product.stock !== "out_of_stock" ? (
                <div role="group" aria-label={t.cart.qty} className="flex h-14 items-center justify-between rounded-full border border-line sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label={t.cart.less}
                    className="grid h-14 w-14 place-items-center text-xl text-silver disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="text-lg font-semibold text-silver" aria-live="polite">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
                    disabled={qty >= MAX_QTY}
                    aria-label={t.cart.more}
                    className="grid h-14 w-14 place-items-center text-xl text-silver disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              ) : null}
              <AddToCart fish={product} qty={qty} size="lg" className="w-full sm:w-auto" />
              <Button href={enquiryLink(product.name.en, product.slug)} size="lg" className="w-full sm:w-auto">
                <WhatsAppIcon />
                {t.fish.orderThis}
              </Button>
            </div>

            <p className="mt-6 flex items-center gap-3 text-sm text-mist">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface text-water-soft">
                <TruckIcon width={18} height={18} />
              </span>
              {t.fish.delivery}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

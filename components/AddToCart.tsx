"use client";

import type { Fish } from "@/content/fish";
import { MAX_QTY, useCart } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import { useLang } from "@/lib/language";
import { BagIcon } from "./Icons";

/**
 * Adds one of a product to the cart (with the fish animation) without opening
 * the cart. Once the product is in the cart, it becomes a − / + control showing
 * the quantity in the cart; taking it below 1 removes the product and brings
 * back "Add to cart". Used on the product cards and the product page.
 */
export function AddToCart({
  fish,
  className = "",
  size = "sm",
}: {
  fish: Fish;
  className?: string;
  size?: "sm" | "lg";
}) {
  const { t } = useLang();
  const { items, add, setQty, remove } = useCart();
  const inCart = items.find((i) => i.slug === fish.slug);
  const soldOut = fish.stock === "out_of_stock";
  const lg = size === "lg";
  const sizing = lg ? "px-7 py-4 text-base" : "px-3.5 py-2 text-sm";
  const icon = lg ? 20 : 16;

  if (soldOut) {
    return (
      <button type="button" disabled className={`btn btn-outline cursor-not-allowed opacity-50 ${sizing} ${className}`}>
        {t.fish.outOfStock}
      </button>
    );
  }

  // in the cart: − quantity +, always the cart's own quantity
  if (inCart) {
    const step = lg ? "h-[3.25rem] w-14 text-xl" : "h-9 w-9 text-lg";
    return (
      <div
        role="group"
        aria-label={`${t.cart.qty}: ${fish.name.en}`}
        className={`flex items-center justify-between rounded-full border border-magenta-light/35 bg-magenta/5 text-silver ${lg ? "w-full sm:w-44" : className}`}
      >
        <button
          type="button"
          onClick={() => (inCart.qty <= 1 ? remove(fish.slug) : setQty(fish.slug, inCart.qty - 1))}
          aria-label={t.cart.less}
          className={`grid shrink-0 place-items-center rounded-full leading-none transition-colors hover:bg-magenta/15 ${step}`}
        >
          −
        </button>
        <span className={`min-w-6 text-center font-semibold ${lg ? "text-lg" : "text-sm"}`} aria-live="polite">
          {inCart.qty}
        </span>
        <button
          type="button"
          onClick={() => add(fish, 1)}
          disabled={inCart.qty >= MAX_QTY}
          aria-label={t.cart.more}
          className={`grid shrink-0 place-items-center rounded-full leading-none transition-colors hover:bg-magenta/15 disabled:opacity-30 ${step}`}
        >
          +
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        flyToCart(e.currentTarget, fish.slug);
        add(fish, 1);
      }}
      aria-label={`${t.cart.add}: ${fish.name.en}`}
      className={`btn btn-outline whitespace-nowrap ${sizing} ${className}`}
    >
      <BagIcon width={icon} height={icon} />
      {t.cart.add}
    </button>
  );
}

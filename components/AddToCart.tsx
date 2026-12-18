"use client";

import { useEffect, useState } from "react";
import type { Fish } from "@/content/fish";
import { useCart } from "@/lib/cart";
import { flyToCart } from "@/lib/fly-to-cart";
import { useLang } from "@/lib/language";
import { BagIcon, CheckIcon } from "./Icons";

/**
 * Adds a product to the cart without opening it; the cart button in the header
 * shows the new count. On a product card, once added, it opens the cart instead.
 */
export function AddToCart({
  fish,
  qty = 1,
  className = "",
  size = "sm",
}: {
  fish: Fish;
  qty?: number;
  className?: string;
  size?: "sm" | "lg";
}) {
  const { t } = useLang();
  const { items, add, open } = useCart();
  const inCart = items.find((i) => i.slug === fish.slug);
  // on the product page: "Added to cart" for a moment after each tap
  const [justAdded, setJustAdded] = useState(false);
  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [justAdded]);
  const soldOut = fish.stock === "out_of_stock";
  const sizing = size === "lg" ? "px-7 py-4 text-base" : "px-3.5 py-2 text-sm";
  const icon = size === "lg" ? 20 : 16;

  if (soldOut) {
    return (
      <button type="button" disabled className={`btn btn-outline cursor-not-allowed opacity-50 ${sizing} ${className}`}>
        {t.fish.outOfStock}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        if (inCart && qty === 1 && size === "sm") open();
        else {
          flyToCart(e.currentTarget, fish.slug);
          add(fish, qty);
          setJustAdded(true);
        }
      }}
      aria-label={`${inCart && size === "sm" ? t.cart.inCart : t.cart.add}: ${fish.name.en}`}
      className={`btn btn-outline whitespace-nowrap ${sizing} ${className}`}
    >
      {(inCart && size === "sm") || justAdded ? <CheckIcon width={icon} height={icon} /> : <BagIcon width={icon} height={icon} />}
      {inCart && size === "sm" ? t.cart.inCart : justAdded ? t.cart.added : t.cart.add}
      <span className="sr-only" aria-live="polite">
        {justAdded ? t.cart.added : ""}
      </span>
    </button>
  );
}

"use client";

import { useCart } from "@/lib/cart";
import { useLang } from "@/lib/language";
import { BagIcon } from "./Icons";

/** Header button with the number of items in the cart. */
export function CartButton() {
  const { t } = useLang();
  const { count, open } = useCart();
  return (
    <button
      type="button"
      onClick={open}
      aria-label={count ? `${t.cart.open} (${t.cart.items.replace("{n}", String(count))})` : t.cart.open}
      className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-surface/70 text-silver transition-colors hover:border-magenta-light"
    >
      <BagIcon />
      {count ? (
        <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-magenta px-1 text-[0.7rem] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </button>
  );
}

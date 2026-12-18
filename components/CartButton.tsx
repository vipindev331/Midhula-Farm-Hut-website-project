"use client";

import { useEffect, useState } from "react";
import { FISH_COLORS, fishSvg, INCOMING_EVENT, LANDED_EVENT, type FishColors, type FishLanding } from "@/lib/fly-to-cart";
import { useCart } from "@/lib/cart";
import { useLang } from "@/lib/language";
import { BagIcon } from "./Icons";

// Where each fish swims in the cart's water: height, speed and starting point
const lanes = [
  { bottom: 4, duration: 5.2, delay: 0 },
  { bottom: 9, duration: 6.4, delay: -2.1 },
  { bottom: 2, duration: 7.1, delay: -4.3 },
];

/**
 * The cart box at the right of the header, labelled "Cart", with the number
 * of items. It is a little tank of water: each product added appears as a small fish swimming in it (up to 3),
 * and an added product's fish drops into it (see lib/fly-to-cart.ts).
 */
export function CartButton() {
  const { t } = useLang();
  const { count, items, open } = useCart();
  // fish still flying here: shown once they land
  const [incoming, setIncoming] = useState<string[]>([]);
  const [landed, setLanded] = useState<string | null>(null);
  // the colour each product's fish arrived in (a new colour on every tap)
  const [colors, setColors] = useState<Record<string, FishColors>>({});

  useEffect(() => {
    const landing = (e: Event) => (e as CustomEvent<FishLanding>).detail;
    const onIncoming = (e: Event) => setIncoming((list) => [...list, landing(e).slug]);
    const onLanded = (e: Event) => {
      const { slug, colors } = landing(e);
      setLanded(slug);
      setColors((all) => ({ ...all, [slug]: colors }));
      setIncoming((list) => {
        const i = list.indexOf(slug);
        return i < 0 ? list : [...list.slice(0, i), ...list.slice(i + 1)];
      });
    };
    window.addEventListener(INCOMING_EVENT, onIncoming);
    window.addEventListener(LANDED_EVENT, onLanded);
    return () => {
      window.removeEventListener(INCOMING_EVENT, onIncoming);
      window.removeEventListener(LANDED_EVENT, onLanded);
    };
  }, []);

  // the latest products added, one fish each
  const fish = items.filter((item) => !incoming.includes(item.slug)).slice(-3);

  return (
    <button
      type="button"
      onClick={open}
      aria-label={count ? `${t.cart.open} (${t.cart.items.replace("{n}", String(count))})` : t.cart.open}
      className="relative flex shrink-0 flex-col items-center gap-0.5 rounded-xl border border-line bg-surface/70 p-1 pb-0.5 transition-colors hover:border-magenta-light md:gap-1 md:p-1.5 md:pb-1"
    >
      {/* the tank: water with a fish for each product added */}
      <span
        data-cart-target
        className="relative grid h-8 w-11 place-items-center overflow-hidden rounded-lg border border-[rgb(140_190_255/0.35)] bg-pond/60 text-silver md:h-9 md:w-12"
      >
        <span className="cart-water" style={{ height: count ? "58%" : "46%" }} aria-hidden>
          <svg className="cart-wave" viewBox="0 0 88 8" preserveAspectRatio="none">
            <path d="M0 4 Q11 0 22 4 T44 4 T66 4 T88 4 V8 H0 Z" />
          </svg>
          {fish.map((item, i) => (
            <span
              key={`${item.slug}-${colors[item.slug]?.[0] ?? ""}`}
              className={`cart-fish ${item.slug === landed ? "cart-fish-new" : ""}`}
              style={{ bottom: lanes[i].bottom, animationDuration: `${lanes[i].duration}s`, animationDelay: `${lanes[i].delay}s` }}
              dangerouslySetInnerHTML={{ __html: fishSvg(colors[item.slug] ?? FISH_COLORS[i % FISH_COLORS.length], 10) }}
            />
          ))}
        </span>
        <BagIcon width={18} height={18} className="relative drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" />
      </span>
      <span className="text-[0.6rem] leading-none font-semibold tracking-wide text-silver md:text-[0.65rem]">{t.cart.label}</span>
      {count ? (
        <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-magenta px-1 text-[0.7rem] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </button>
  );
}

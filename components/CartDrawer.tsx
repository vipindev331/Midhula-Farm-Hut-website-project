"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MAX_QTY, useCart } from "@/lib/cart";
import { useLang } from "@/lib/language";
import { FishArt } from "./FishArt";
import { BagIcon, TrashIcon, WhatsAppIcon } from "./Icons";
import { useSite } from "./SiteProvider";

const rupees = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;

/** The cart, sliding in from the right. Sends everything as one WhatsApp enquiry. */
export function CartDrawer() {
  const { t, lang } = useLang();
  const { items, isOpen, count, total, unpriced, setQty, remove, clear, close } = useCart();
  const { cartLink, cartMessage, canPrefill } = useSite();
  const [copied, setCopied] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  // Escape closes; the page behind does not scroll while the cart is open
  useEffect(() => {
    if (!isOpen) return;
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  const send = async () => {
    // a business link cannot carry text: copy the order so it can be pasted
    if (!canPrefill) {
      try {
        await navigator.clipboard.writeText(cartMessage(items));
        setCopied(true);
      } catch {
        // clipboard blocked: the chat still opens
      }
    }
  };

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? "visible" : "invisible"}`} aria-hidden={!isOpen} inert={!isOpen}>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={close}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-pond shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 id="cart-title" className="font-display text-xl font-bold text-silver">
            {t.cart.title}
            {count ? <span className="ml-2 text-sm font-normal text-mist">{t.cart.items.replace("{n}", String(count))}</span> : null}
          </h2>
          <button
            ref={closeButton}
            type="button"
            onClick={close}
            aria-label={t.cart.closeCart}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-silver hover:border-mist"
          >
            ✕
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-surface text-mist">
              <BagIcon width={28} height={28} />
            </span>
            <p className="text-mist">{t.cart.empty}</p>
            <Link href="/products" onClick={close} className="btn btn-primary px-6 py-3 text-sm">
              {t.cart.browse}
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.slug} className="flex gap-4 py-4">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={close}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-surface"
                  >
                    {item.image ? (
                      <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />
                    ) : (
                      <FishArt art={item.art} className="absolute inset-[10%] h-[80%] w-[80%]" />
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={close}
                        className="font-display leading-snug font-semibold text-silver hover:text-white"
                      >
                        {item.name.en}
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(item.slug)}
                        aria-label={`${t.cart.remove}: ${item.name.en}`}
                        className="-mt-1 -mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#ff7a87] transition-colors hover:bg-[#ff4d5e]/12 hover:text-[#ffa3ad]"
                      >
                        <TrashIcon width={16} height={16} />
                      </button>
                    </div>
                    {lang === "ml" && item.name.ml !== item.name.en ? (
                      <p lang="ml" className="font-ml text-xs text-mist">
                        {item.name.ml}
                      </p>
                    ) : null}
                    <p className="mt-0.5 text-xs text-mist">
                      {item.price ? `${rupees(item.price.amount)}${item.price.unit ? ` ${item.price.unit}` : ""}` : t.cart.priceOnRequest}
                      {item.stock !== "in_stock" ? (
                        <span className={item.stock === "out_of_stock" ? "ml-2 text-[#ffb3ba]" : "ml-2 text-[#ffe08a]"}>
                          · {item.stock === "out_of_stock" ? t.fish.outOfStock : t.fish.lowStock}
                        </span>
                      ) : null}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <div role="group" aria-label={`${t.cart.qty}: ${item.name.en}`} className="flex items-center rounded-full border border-line">
                        <button
                          type="button"
                          onClick={() => setQty(item.slug, item.qty - 1)}
                          disabled={item.qty <= 1}
                          aria-label={t.cart.less}
                          className="grid h-8 w-8 place-items-center text-silver disabled:opacity-30"
                        >
                          −
                        </button>
                        <span className="min-w-7 text-center text-sm font-semibold text-silver" aria-live="polite">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(item.slug, item.qty + 1)}
                          disabled={item.qty >= MAX_QTY}
                          aria-label={t.cart.more}
                          className="grid h-8 w-8 place-items-center text-silver disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-display font-bold text-silver">
                        {item.price ? rupees(item.price.amount * item.qty) : "—"}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="space-y-3 border-t border-line px-5 pt-4 pb-5">
              <div className="flex items-baseline justify-between">
                <span className="text-mist">{t.cart.total}</span>
                <span className="font-display text-2xl font-bold text-silver">{rupees(total)}</span>
              </div>
              {unpriced ? <p className="text-right text-xs text-mist">{t.cart.unpriced.replace("{n}", String(unpriced))}</p> : null}
              <p className="text-xs text-mist">{t.cart.delivery}</p>
              <a
                href={cartLink(items)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={send}
                className="btn btn-primary w-full px-6 py-3.5"
              >
                <WhatsAppIcon />
                {t.cart.send}
              </a>
              {copied ? <p role="status" className="text-center text-xs text-[#8fe39b]">{t.cart.copied}</p> : null}
              <button
                type="button"
                onClick={() => {
                  clear();
                  setCopied(false);
                }}
                className="w-full text-center text-sm text-mist hover:text-silver"
              >
                {t.cart.clear}
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

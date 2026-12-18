"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_QTY, useCart } from "@/lib/cart";
import {
  checkDelivery,
  EMPTY_DELIVERY,
  loadDelivery,
  saveDelivery,
  type DeliveryDetails,
  type DeliveryErrors,
  type DeliveryField,
} from "@/lib/delivery";
import { useLang } from "@/lib/language";
import { FishArt } from "./FishArt";
import { BagIcon, TrashIcon, WhatsAppIcon } from "./Icons";
import { useSite } from "./SiteProvider";

const rupees = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;

/**
 * The cart, sliding in from the right: the items, then the delivery details
 * (all required), sent together as one WhatsApp order.
 */
export function CartDrawer() {
  const { t, lang } = useLang();
  const { items, isOpen, count, total, unpriced, setQty, remove, clear, close } = useCart();
  const { cartLink, cartMessage, canPrefill } = useSite();
  const [copied, setCopied] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [delivery, setDelivery] = useState<DeliveryDetails>(EMPTY_DELIVERY);
  const [errors, setErrors] = useState<DeliveryErrors>({});
  const [tried, setTried] = useState(false); // errors show after the first try to send
  const loadedDetails = useRef(false);

  // the details this customer used last time, once the cart first opens
  useEffect(() => {
    if (isOpen && !loadedDetails.current) {
      loadedDetails.current = true;
      setDelivery(loadDelivery());
    }
  }, [isOpen]);

  const update = (field: DeliveryField, value: string) => {
    const next = { ...delivery, [field]: value };
    setDelivery(next);
    if (tried) setErrors(checkDelivery(next));
  };

  const errorText = (field: DeliveryField) => {
    const error = errors[field];
    if (!error) return null;
    if (error === "required") return t.cart.errors.required;
    return field === "phone"
      ? t.cart.errors.phone
      : field === "pincode"
        ? t.cart.errors.pincode
        : t.cart.errors.address;
  };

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

  const send = (e: FormEvent) => {
    e.preventDefault();
    const found = checkDelivery(delivery);
    setTried(true);
    setErrors(found);
    const first = (["name", "phone", "address", "pincode"] as const).find((f) => found[f]);
    if (first) {
      document.getElementById(`delivery-${first}`)?.focus();
      return;
    }
    saveDelivery(delivery);
    // a business link cannot carry text: copy the order so it can be pasted
    if (!canPrefill) {
      navigator.clipboard
        ?.writeText(cartMessage(items, delivery))
        .then(() => setCopied(true))
        .catch(() => {
          // clipboard blocked: the chat still opens
        });
    }
    window.open(cartLink(items, delivery), "_blank", "noopener,noreferrer");
  };

  const hasErrors = tried && Object.keys(errors).length > 0;
  const input =
    "w-full rounded-xl border bg-surface px-3.5 py-2.5 text-[0.95rem] text-silver placeholder:text-mist/60 transition-colors focus:outline-none focus:ring-2 focus:ring-magenta-light/40";
  const field = (name: DeliveryField) =>
    `${input} ${errors[name] ? "border-[#ff4d5e]/70 focus:border-[#ff4d5e]" : "border-line focus:border-magenta-light"}`;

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
            {count ? (
              <span className="ml-2 text-sm font-normal text-mist">{t.cart.items.replace("{n}", String(count))}</span>
            ) : null}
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
            <div className="flex-1 overflow-y-auto px-5">
              <ul className="divide-y divide-line">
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
                        {item.price
                          ? `${rupees(item.price.amount)}${item.price.unit ? ` ${item.price.unit}` : ""}`
                          : t.cart.priceOnRequest}
                        {item.stock !== "in_stock" ? (
                          <span
                            className={item.stock === "out_of_stock" ? "ml-2 text-[#ffb3ba]" : "ml-2 text-[#ffe08a]"}
                          >
                            · {item.stock === "out_of_stock" ? t.fish.outOfStock : t.fish.lowStock}
                          </span>
                        ) : null}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-3">
                        <div
                          role="group"
                          aria-label={`${t.cart.qty}: ${item.name.en}`}
                          className="flex items-center rounded-full border border-line"
                        >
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

              {/* where to deliver: all fields required, sent with the items */}
              <form id="cart-form" noValidate onSubmit={send} className="border-t border-line pt-5 pb-6">
                <h3 className="font-display text-lg font-semibold text-silver">{t.cart.details}</h3>
                <p className="mt-1 text-xs text-mist">{t.cart.detailsNote}</p>

                <div className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="delivery-name" className="mb-1.5 block text-sm font-medium text-silver">
                      {t.cart.name}{" "}
                      <span className="text-[#ff7a87]" aria-hidden>
                        *
                      </span>
                    </label>
                    <input
                      id="delivery-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={80}
                      value={delivery.name}
                      onChange={(e) => update("name", e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "delivery-name-error" : undefined}
                      className={field("name")}
                    />
                    {errorText("name") ? (
                      <p id="delivery-name-error" className="mt-1 text-xs text-[#ff9aa4]">
                        {errorText("name")}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label htmlFor="delivery-phone" className="mb-1.5 block text-sm font-medium text-silver">
                      {t.cart.phone}{" "}
                      <span className="text-[#ff7a87]" aria-hidden>
                        *
                      </span>
                    </label>
                    <input
                      id="delivery-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      maxLength={16}
                      placeholder="98765 43210"
                      value={delivery.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "delivery-phone-error" : undefined}
                      className={field("phone")}
                    />
                    {errorText("phone") ? (
                      <p id="delivery-phone-error" className="mt-1 text-xs text-[#ff9aa4]">
                        {errorText("phone")}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label htmlFor="delivery-address" className="mb-1.5 block text-sm font-medium text-silver">
                      {t.cart.address}{" "}
                      <span className="text-[#ff7a87]" aria-hidden>
                        *
                      </span>
                    </label>
                    <textarea
                      id="delivery-address"
                      name="address"
                      autoComplete="street-address"
                      required
                      rows={3}
                      maxLength={300}
                      placeholder={t.cart.addressHint}
                      value={delivery.address}
                      onChange={(e) => update("address", e.target.value)}
                      aria-invalid={Boolean(errors.address)}
                      aria-describedby={errors.address ? "delivery-address-error" : undefined}
                      className={`${field("address")} resize-none`}
                    />
                    {errorText("address") ? (
                      <p id="delivery-address-error" className="mt-1 text-xs text-[#ff9aa4]">
                        {errorText("address")}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label htmlFor="delivery-pincode" className="mb-1.5 block text-sm font-medium text-silver">
                      {t.cart.pincode}{" "}
                      <span className="text-[#ff7a87]" aria-hidden>
                        *
                      </span>
                    </label>
                    <input
                      id="delivery-pincode"
                      name="pincode"
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      required
                      maxLength={6}
                      placeholder="680312"
                      value={delivery.pincode}
                      onChange={(e) => update("pincode", e.target.value.replace(/\D/g, ""))}
                      aria-invalid={Boolean(errors.pincode)}
                      aria-describedby={errors.pincode ? "delivery-pincode-error" : undefined}
                      className={`${field("pincode")} max-w-40`}
                    />
                    {errorText("pincode") ? (
                      <p id="delivery-pincode-error" className="mt-1 text-xs text-[#ff9aa4]">
                        {errorText("pincode")}
                      </p>
                    ) : null}
                  </div>
                </div>
              </form>
            </div>

            <footer className="space-y-3 border-t border-line px-5 pt-4 pb-5">
              <div className="flex items-baseline justify-between">
                <span className="text-mist">{t.cart.total}</span>
                <span className="font-display text-2xl font-bold text-silver">{rupees(total)}</span>
              </div>
              {unpriced ? (
                <p className="text-right text-xs text-mist">{t.cart.unpriced.replace("{n}", String(unpriced))}</p>
              ) : null}
              <p className="text-xs text-mist">{t.cart.delivery}</p>
              {hasErrors ? (
                <p role="alert" className="text-center text-xs text-[#ff9aa4]">
                  {t.cart.fixErrors}
                </p>
              ) : null}
              <button type="submit" form="cart-form" className="btn btn-primary w-full px-6 py-3.5">
                <WhatsAppIcon />
                {t.cart.send}
              </button>
              {copied ? (
                <p role="status" className="text-center text-xs text-[#8fe39b]">
                  {t.cart.copied}
                </p>
              ) : null}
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

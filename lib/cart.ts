"use client";

import { useSyncExternalStore } from "react";
import type { Fish } from "@/content/fish";

// The visitor's cart, kept in this browser (localStorage) so it survives
// reloads. No account is needed: the cart is sent as a WhatsApp enquiry.

export type CartItem = Pick<Fish, "slug" | "name" | "price" | "stock" | "image" | "art"> & { qty: number };
type State = { items: CartItem[]; open: boolean };

const KEY = "mfh-cart";
export const MAX_QTY = 99;
const EMPTY: State = { items: [], open: false };

let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read(): CartItem[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((i) => i && typeof i.slug === "string" && i.qty > 0) : [];
  } catch {
    return [];
  }
}

function set(next: Partial<State>, save = true) {
  state = { ...state, ...next };
  if (save && next.items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state.items));
    } catch {
      // storage full or blocked: the cart still works until the page closes
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    set({ items: read() }, false);
    // keep several open tabs in step
    window.addEventListener("storage", (e) => e.key === KEY && set({ items: read() }, false));
  }
  return () => {
    listeners.delete(listener);
  };
}

const clamp = (qty: number) => Math.max(1, Math.min(MAX_QTY, Math.round(qty) || 1));

export const cart = {
  /** Adds a product, or more of it; its details are refreshed from the page. */
  add(fish: Fish, qty = 1) {
    const { slug, name, price, stock, image, art } = fish;
    const existing = state.items.find((i) => i.slug === slug);
    const item = { slug, name, price, stock, image, art, qty: clamp((existing?.qty ?? 0) + qty) };
    set({ items: existing ? state.items.map((i) => (i.slug === slug ? item : i)) : [...state.items, item] });
  },
  setQty(slug: string, qty: number) {
    set({ items: state.items.map((i) => (i.slug === slug ? { ...i, qty: clamp(qty) } : i)) });
  },
  remove(slug: string) {
    set({ items: state.items.filter((i) => i.slug !== slug) });
  },
  clear() {
    set({ items: [] });
  },
  open() {
    set({ open: true });
  },
  close() {
    set({ open: false });
  },
};

export function useCart() {
  const { items, open } = useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );
  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((sum, i) => sum + (i.price ? i.price.amount * i.qty : 0), 0);
  const unpriced = items.filter((i) => !i.price).length;
  return { items, isOpen: open, count, total, unpriced, ...cart };
}

"use client";

import { useSyncExternalStore } from "react";
import { dictionaries, type Lang } from "@/content/i18n";

// A tiny store so every section can read the language without a provider.
const STORAGE_KEY = "mfh-lang";
let current: Lang = "en";
let loaded = false;
const listeners = new Set<() => void>();

function apply(lang: Lang) {
  current = lang;
  document.documentElement.lang = lang;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!loaded) {
    loaded = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "ml" || saved === "en") apply(saved);
    } catch {
      // storage unavailable: keep English
    }
  }
  return () => {
    listeners.delete(listener);
  };
}

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore
  }
  apply(lang);
}

export function useLang() {
  const lang = useSyncExternalStore(
    subscribe,
    () => current,
    () => "en" as Lang,
  );
  return { lang, t: dictionaries[lang], setLang };
}

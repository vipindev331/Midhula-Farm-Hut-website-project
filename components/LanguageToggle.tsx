"use client";

import { useLang } from "@/lib/language";

export function LanguageToggle({ className = "", size = "md" }: { className?: string; size?: "sm" | "md" }) {
  const small = size === "sm";
  const { lang, setLang, t } = useLang();
  return (
    <div
      role="group"
      aria-label={t.langLabel}
      className={`inline-flex rounded-full border border-line bg-surface/70 font-semibold ${small ? "p-0.5 text-[0.7rem]" : "p-1 text-xs"} ${className}`}
    >
      {(
        [
          ["en", "EN", "English"],
          ["ml", "മല", "മലയാളം"],
        ] as const
      ).map(([code, label, full]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          aria-label={full}
          onClick={() => setLang(code)}
          className={`rounded-full transition-colors ${small ? "min-w-8 px-2.5 py-1" : "min-w-10 px-3 py-1.5"} ${
            lang === code ? "bg-magenta text-white shadow-[0_0_16px_-4px_rgb(214_51_143/0.8)]" : "text-mist hover:text-silver"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

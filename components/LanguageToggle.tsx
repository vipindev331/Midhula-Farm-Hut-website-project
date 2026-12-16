"use client";

import { useLang } from "@/lib/language";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  return (
    <div
      role="group"
      aria-label={t.langLabel}
      className={`inline-flex rounded-full border border-line bg-surface/70 p-1 text-xs font-semibold ${className}`}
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
          className={`min-w-10 rounded-full px-3 py-1.5 transition-colors ${
            lang === code ? "bg-magenta text-white shadow-[0_0_16px_-4px_rgb(214_51_143/0.8)]" : "text-mist hover:text-silver"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

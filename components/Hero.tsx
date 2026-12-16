"use client";

import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { HeroPond } from "./HeroPond";
import { ArrowIcon, WhatsAppIcon } from "./Icons";
import { LogoBadge } from "./LogoBadge";

export function Hero() {
  const { t, lang } = useLang();
  const { whatsappLink } = useSite();
  return (
    <section
      id="top"
      className="relative isolate flex min-h-svh items-center overflow-hidden pt-20 pb-16 md:pt-24"
      style={{
        background:
          "radial-gradient(120% 70% at 70% 30%, rgba(47,111,214,0.16) 0%, rgba(10,10,15,0) 60%), radial-gradient(80% 60% at 15% 85%, rgba(160,16,110,0.14) 0%, rgba(10,10,15,0) 60%), #0a0a0f",
      }}
    >
      <HeroPond className="-z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-pond" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
        {/* badge: the drops fall from its blue drips */}
        <div className="relative mx-auto lg:order-2">
          <div
            className="absolute inset-[-25%] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(214,51,143,0.28), rgba(47,111,214,0.12) 55%, transparent 70%)" }}
            aria-hidden
          />
          <LogoBadge size="clamp(150px, 34vw, 380px)" priority dripMarkers className="rounded-full shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
        </div>

        <div className="relative text-center lg:order-1 lg:text-left">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface/85 px-4 py-1.5 text-xs font-medium tracking-wide text-mist">
            <span className="h-1.5 w-1.5 rounded-full bg-leaf shadow-[0_0_10px_2px_rgba(61,170,79,0.7)]" aria-hidden />
            {t.hero.eyebrow}
          </p>
          <h1 lang="en" className="font-display text-[2.3rem] leading-[1.04] min-[400px]:text-[2.6rem] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            <span className="text-metal">Find your need</span>{" "}
            <span className="whitespace-nowrap">
              <span className="text-metal">and feel the </span>
              <span className="bg-gradient-to-r from-magenta-light via-[#e86bb3] to-water-soft bg-clip-text text-transparent">
                reality
              </span>
            </span>
          </h1>
          <p lang="ml" className="mt-4 font-ml text-lg font-semibold text-silver/85 sm:text-xl">
            {t.hero.taglineAlt}
          </p>
          <p
            lang={lang}
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-mist sm:text-lg lg:mx-0"
          >
            {t.hero.body}
          </p>
          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button href={whatsappLink()} size="lg" className="w-full sm:w-auto">
              <WhatsAppIcon />
              {t.order}
            </Button>
            <Button href="#fish" variant="outline" size="lg" className="w-full sm:w-auto">
              {t.hero.seeFish}
              <ArrowIcon width={18} height={18} />
            </Button>
          </div>
          <p className="mt-8 hidden items-center gap-2 text-xs tracking-[0.18em] text-mist/80 uppercase md:inline-flex" aria-hidden>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-water-soft opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-water-soft" />
            </span>
            {t.hero.hint}
          </p>
        </div>
      </div>
    </section>
  );
}

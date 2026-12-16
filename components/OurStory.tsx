"use client";

import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { CheckIcon, PinIcon } from "./Icons";
import { PondScene } from "./PondScene";
import { Reveal, SectionHeading } from "./Reveal";

export function OurStory() {
  const { t } = useLang();
  const { site } = useSite();
  return (
    <section id="farm" className="relative overflow-hidden px-4 py-16 sm:px-6 md:py-24">
      <div
        className="pointer-events-none absolute top-1/2 left-0 -z-10 h-[600px] w-[600px] -translate-x-1/3 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(61,170,79,0.12), transparent 65%)" }}
        aria-hidden
      />
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="card relative aspect-[4/5] overflow-hidden rounded-[2rem]">
            <PondScene />
            {/* location label, centred along the bottom of the card */}
            <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-line bg-pond/85 px-4 py-3 whitespace-nowrap shadow-lg backdrop-blur">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-pond text-magenta-soft">
              <PinIcon />
            </span>
            <span className="text-sm leading-tight">
              <span className="block font-semibold text-silver">Chembuchira, Mupliyam</span>
              <span className="block text-mist">Thrissur, Kerala</span>
            </span>
            </div>
          </div>
        </Reveal>

        <div>
          <SectionHeading kicker={t.story.kicker} title={t.story.title} align="left" />
          {t.story.body.map((para, i) => (
            <Reveal key={i} delay={0.08 + i * 0.06}>
              <p className="mt-5 text-base leading-relaxed text-mist sm:text-lg">{para}</p>
            </Reveal>
          ))}
          <ul className="mt-8 space-y-3">
            {t.story.points.map((point, i) => (
              <Reveal as="li" key={i} delay={0.2 + i * 0.06} className="flex items-center gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-leaf/15 text-leaf">
                  <CheckIcon width={16} height={16} />
                </span>
                <span className="text-silver">{point}</span>
              </Reveal>
            ))}
          </ul>
          {site.tagline ? (
            <Reveal delay={0.4}>
              <p className="mt-10 font-display text-sm tracking-[0.2em] text-mist uppercase">
                “{site.tagline}”
              </p>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}

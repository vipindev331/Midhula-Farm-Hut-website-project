"use client";

import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { CheckIcon, PinIcon } from "./Icons";
import { Reveal, SectionHeading } from "./Reveal";

// TODO: swap the illustration for real pond and tank photos when they arrive.
function PondScene() {
  const fish = [
    { x: 150, y: 210, r: -20, c: "#d6338f", d: "0s" },
    { x: 250, y: 300, r: 160, c: "#2f6fd6", d: "-1.5s" },
    { x: 205, y: 390, r: 30, c: "#3daa4f", d: "-3s" },
    { x: 290, y: 180, r: 200, c: "#f2b632", d: "-2.2s" },
    { x: 120, y: 330, r: -60, c: "#ff4d5e", d: "-0.8s" },
  ];
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="pond-water" cx="0.45" cy="0.4" r="0.75">
          <stop offset="0" stopColor="#123a7a" />
          <stop offset="0.6" stopColor="#0b1d40" />
          <stop offset="1" stopColor="#070b18" />
        </radialGradient>
        <linearGradient id="pond-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2f2f6" />
          <stop offset="0.5" stopColor="#6c6c78" />
          <stop offset="1" stopColor="#d9d9e0" />
        </linearGradient>
        <clipPath id="pond-clip">
          <path d="M70 90 C140 30 300 40 345 120 C390 200 370 330 330 400 C290 470 150 480 90 420 C30 360 0 150 70 90 Z" />
        </clipPath>
      </defs>
      <path
        d="M70 90 C140 30 300 40 345 120 C390 200 370 330 330 400 C290 470 150 480 90 420 C30 360 0 150 70 90 Z"
        fill="url(#pond-water)"
        stroke="url(#pond-edge)"
        strokeWidth="3"
      />
      <g clipPath="url(#pond-clip)">
        <g fill="none" stroke="#7aa7f0" strokeOpacity="0.45">
          <circle className="pond-ring" cx="200" cy="260" r="60" />
          <circle className="pond-ring" style={{ animationDelay: "-1.3s" }} cx="200" cy="260" r="60" />
          <circle className="pond-ring" style={{ animationDelay: "-2.6s" }} cx="200" cy="260" r="60" />
        </g>
        {fish.map((f, i) => (
          <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.r})`}>
            <g className="fish-swim" style={{ animationDelay: f.d }}>
              <circle cx="-14" cy="0" r="16" fill={f.c} opacity="0.18" />
              <path d="M-6 0 C-12 -4 -20 -12 -30 -11 C-26 -3 -26 3 -30 11 C-20 12 -12 4 -6 0 Z" fill={f.c} />
              <ellipse cx="4" cy="0" rx="12" ry="4" fill="#e9e9f2" />
              <circle cx="12" cy="-1.8" r="1.1" fill="#0a0a0f" />
              <circle cx="12" cy="1.8" r="1.1" fill="#0a0a0f" />
            </g>
          </g>
        ))}
      </g>
      {/* lily pads */}
      <g>
        <path d="M300 140 L300 106 A34 34 0 1 0 324 116 Z" fill="#2f8a43" stroke="#7fdc8e" strokeOpacity="0.35" />
        <path d="M110 410 L110 384 A26 26 0 1 0 129.9 393.3 Z" fill="#3daa4f" />
        <circle cx="309" cy="122" r="7" fill="#d6338f" />
        <circle cx="309" cy="122" r="3" fill="#ffd1ea" />
      </g>
    </svg>
  );
}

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
          <div className="card relative aspect-[4/5] overflow-hidden rounded-[2rem] p-6">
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

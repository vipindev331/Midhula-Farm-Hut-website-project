"use client";

import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { ArrowIcon, PinIcon, WhatsAppIcon } from "./Icons";
import { Reveal, SectionHeading } from "./Reveal";

export function VisitFarm() {
  const { t } = useLang();
  const { site, whatsappLink } = useSite();
  return (
    <section id="contact" className="relative px-4 py-16 sm:px-6 md:py-24">
      <div className="card relative mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] lg:grid-cols-2">
        <div className="relative z-10 p-8 sm:p-12">
          <SectionHeading kicker={t.visit.kicker} title={t.visit.title} body={t.visit.body} align="left" />
          <Reveal delay={0.1}>
            <address className="mt-8 flex gap-4 not-italic">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pond text-magenta-soft ring-1 ring-magenta/40">
                <PinIcon />
              </span>
              <span>
                <span className="block text-xs font-semibold tracking-[0.18em] text-mist uppercase">{t.visit.address}</span>
                <span className="mt-1 block text-silver">
                  {site.name}
                  {site.address.lines.map((line) => (
                    <span key={line} className="block text-mist">
                      {line}
                    </span>
                  ))}
                </span>
              </span>
            </address>
          </Reveal>
          <Reveal delay={0.18} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button href={site.directionsUrl}>
              {t.visit.directions}
              <ArrowIcon width={18} height={18} />
            </Button>
            <Button href={whatsappLink()} variant="outline">
              <WhatsAppIcon />
              WhatsApp
            </Button>
          </Reveal>
        </div>

        {/* stylised map: a link to the farm on Google Maps */}
        <a
          href={site.mapUrl || undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t.visit.map}: ${site.name}`}
          className="group relative block min-h-72 overflow-hidden border-t border-line lg:border-t-0 lg:border-l"
          style={{ background: "radial-gradient(80% 80% at 50% 50%, #12182a, #0b0b10)" }}
        >
          <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
            <g fill="none" stroke="#7aa7f0" strokeOpacity="0.12">
              {[40, 80, 120, 160, 200, 240].map((r) => (
                <ellipse key={r} cx="200" cy="200" rx={r} ry={r * 0.72} transform="rotate(-18 200 200)" />
              ))}
            </g>
            <path d="M-20 300 C80 260 140 330 220 280 S340 180 420 210" stroke="#d9d9e0" strokeOpacity="0.25" strokeWidth="6" fill="none" />
            <path d="M-20 300 C80 260 140 330 220 280 S340 180 420 210" stroke="#0a0a0f" strokeWidth="2" strokeDasharray="8 8" fill="none" />
            <path d="M120 -20 C150 80 170 140 200 190" stroke="#d9d9e0" strokeOpacity="0.18" strokeWidth="4" fill="none" />
            <path d="M260 60 c30 -10 60 10 50 40 c-10 30 -60 30 -70 0 c-6 -20 4 -34 20 -40 Z" fill="#2f6fd6" fillOpacity="0.35" />
            <path d="M80 120 c24 -8 44 8 38 28 c-6 22 -44 22 -50 2 c-4 -14 2 -24 12 -30 Z" fill="#2f6fd6" fillOpacity="0.25" />
            <g fill="#3daa4f" fillOpacity="0.4">
              <circle cx="320" cy="320" r="10" /><circle cx="340" cy="300" r="7" /><circle cx="70" cy="230" r="8" />
              <circle cx="90" cy="250" r="6" /><circle cx="300" cy="140" r="6" />
            </g>
            <g className="pond-ring" style={{ transformOrigin: "200px 200px" }}>
              <circle cx="200" cy="200" r="30" fill="none" stroke="#d6338f" strokeOpacity="0.6" />
            </g>
          </svg>
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full text-magenta-light drop-shadow-[0_0_14px_rgba(214,51,143,0.8)] transition-transform duration-300 group-hover:-translate-y-[110%]">
            <PinIcon width={48} height={48} strokeWidth={1.6} />
          </span>
          <span className="absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-pond/80 px-4 py-2 text-sm whitespace-nowrap text-silver backdrop-blur transition-colors group-hover:border-magenta-light">
            {t.visit.map}
            <ArrowIcon width={16} height={16} />
          </span>
        </a>
      </div>
    </section>
  );
}

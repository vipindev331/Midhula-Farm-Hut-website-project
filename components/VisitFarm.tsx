"use client";

import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { ArrowIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./Icons";
import { Reveal, SectionHeading } from "./Reveal";

export function VisitFarm() {
  const { t } = useLang();
  const { site, whatsappLink } = useSite();
  // what the embedded map searches for: the farm's name and address
  const mapQuery = [site.name, ...site.address.lines].filter(Boolean).join(", ");
  // the WhatsApp number (country code, digits only) shown as e.g. "+91 98765 43210"
  const phone = site.whatsappNumber;
  const phoneText = /^91\d{10}$/.test(phone) ? `+91 ${phone.slice(2, 7)} ${phone.slice(7)}` : `+${phone}`;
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
            {phone ? (
              <div className="mt-5 flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pond text-magenta-soft ring-1 ring-magenta/40">
                  <PhoneIcon />
                </span>
                <span>
                  <span className="block text-xs font-semibold tracking-[0.18em] text-mist uppercase">{t.visit.phone}</span>
                  <a href={`tel:+${phone}`} className="mt-1 block whitespace-nowrap text-silver transition-colors hover:text-magenta-light">
                    {phoneText}
                  </a>
                </span>
              </div>
            ) : null}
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

        {/* the farm on Google Maps (with its own Open in Maps button), darkened to match the site; loads when scrolled near */}
        <div className="relative min-h-80 overflow-hidden border-t border-line bg-[#11131a] lg:min-h-full lg:border-t-0 lg:border-l">
          {mapQuery ? (
            <iframe
              title={`${t.visit.map}: ${site.name}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&hl=en&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0 [filter:invert(0.9)_hue-rotate(180deg)_saturate(0.65)_brightness(0.95)_contrast(0.95)]"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

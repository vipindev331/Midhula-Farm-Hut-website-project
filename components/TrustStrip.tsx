"use client";

import { useLang } from "@/lib/language";
import { HeartIcon, LeafIcon, TagIcon, TruckIcon } from "./Icons";
import { Reveal } from "./Reveal";

const icons = [
  { Icon: LeafIcon, color: "text-leaf", ring: "rgba(61,170,79,0.35)" },
  { Icon: HeartIcon, color: "text-magenta-soft", ring: "rgba(214,51,143,0.35)" },
  { Icon: TruckIcon, color: "text-water-soft", ring: "rgba(47,111,214,0.35)" },
  { Icon: TagIcon, color: "text-[#f2c85a]", ring: "rgba(242,182,50,0.3)" },
];

export function TrustStrip() {
  const { t } = useLang();
  return (
    <section aria-label="Why buy from us" className="relative -mt-8 px-4 sm:px-6">
      <ul className="card mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden rounded-3xl bg-line/50 md:grid-cols-4">
        {t.trust.map((item, i) => {
          const { Icon, color, ring } = icons[i];
          return (
            <Reveal as="li" key={i} delay={i * 0.06} className="flex flex-col items-start gap-3 bg-surface px-4 py-5 min-[480px]:flex-row sm:px-6 sm:py-6">
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full bg-pond ${color}`}
                style={{ boxShadow: `0 0 0 1px ${ring}, 0 0 20px -6px ${ring}` }}
              >
                <Icon />
              </span>
              <span>
                <span className="block font-display text-sm font-semibold text-silver sm:text-base">{item.title}</span>
                <span className="mt-0.5 block text-xs leading-snug text-mist sm:text-sm">{item.text}</span>
              </span>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}

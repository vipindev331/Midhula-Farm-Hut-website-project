"use client";

import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { WhatsAppIcon } from "./Icons";
import { Reveal, SectionHeading } from "./Reveal";

const colors = ["#d6338f", "#3daa4f", "#2f6fd6", "#f2c85a"];

export function HowToOrder() {
  const { t } = useLang();
  const { whatsappLink } = useSite();
  return (
    <section id="order" className="relative px-4 py-16 sm:px-6 md:py-24">
      <SectionHeading kicker={t.how.kicker} title={t.how.title} />

      <ol className="relative mx-auto mt-16 grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {/* the line that links the four drops (one row, large screens) */}
        <span
          className="absolute top-8 right-[12.5%] left-[12.5%] hidden h-px lg:block"
          style={{ background: "linear-gradient(90deg, #d6338f, #3daa4f, #2f6fd6, #f2c85a)", opacity: 0.5 }}
          aria-hidden
        />
        {t.how.steps.map((step, i) => (
          <Reveal as="li" key={i} delay={i * 0.12} className="relative flex flex-col items-center text-center">
            <span className="relative grid h-16 w-16 place-items-center">
              <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full" aria-hidden>
                <path
                  d="M32 4 C40 18 54 28 54 42 A22 22 0 0 1 10 42 C10 28 24 18 32 4 Z"
                  fill="#0a0a0f"
                  stroke={colors[i]}
                  strokeWidth="2"
                  style={{ filter: `drop-shadow(0 0 10px ${colors[i]}88)` }}
                />
              </svg>
              <span className="relative mt-3 font-display text-xl font-bold text-silver">{i + 1}</span>
            </span>
            <h3 className="mt-5 font-display text-xl font-semibold text-silver">{step.title}</h3>
            <p className="mt-2 max-w-xs text-mist">{step.text}</p>
          </Reveal>
        ))}
      </ol>

      <Reveal className="mt-14 flex justify-center">
        <Button href={whatsappLink()} size="lg">
          <WhatsAppIcon />
          {t.order}
        </Button>
      </Reveal>
    </section>
  );
}

"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { BagIcon, BoxIcon, TruckIcon, WhatsAppIcon } from "./Icons";
import { Reveal, SectionHeading } from "./Reveal";

const colors = ["#d6338f", "#3daa4f", "#2f6fd6", "#f2c85a"];
// one icon per step: choose, order on WhatsApp, packed, shipped
const icons = [BagIcon, WhatsAppIcon, BoxIcon, TruckIcon];

export function HowToOrder() {
  const { t } = useLang();
  const { whatsappLink } = useSite();

  // Start the step animations (globals.css: .how-steps) once the steps scroll into view.
  const steps = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = steps.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="order" className="relative px-4 py-16 sm:px-6 md:py-24">
      <SectionHeading kicker={t.how.kicker} title={t.how.title} />

      <ol
        ref={steps}
        className="how-steps relative mx-auto mt-16 grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
      >
        {/* the line that links the four drops (one row, large screens); draws from left to right */}
        <span
          className="how-line absolute top-8 right-[12.5%] left-[12.5%] hidden h-px lg:block"
          style={{ background: "linear-gradient(90deg, #d6338f, #3daa4f, #2f6fd6, #f2c85a)" }}
          aria-hidden
        />
        {t.how.steps.map((step, i) => {
          const Icon = icons[i];
          return (
            <Reveal as="li" key={i} delay={0.3 + i * 0.35} className="relative flex flex-col items-center text-center">
              {/* the drop falls into place in turn, its icon pops in, then a ripple passes along the steps */}
              <span
                className="how-drop relative grid h-16 w-16 place-items-center"
                style={{ "--i": i, color: colors[i] } as CSSProperties}
              >
                <span className="how-ripple" aria-hidden />
                <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                  <path
                    d="M32 4 C40 18 54 28 54 42 A22 22 0 0 1 10 42 C10 28 24 18 32 4 Z"
                    fill="#0a0a0f"
                    stroke={colors[i]}
                    strokeWidth="2"
                    style={{ filter: `drop-shadow(0 0 6px ${colors[i]}40)` }}
                  />
                </svg>
                <Icon className="how-icon relative mt-3.5" width={25} height={25} />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-silver">{step.title}</h3>
              <p className="mt-2 max-w-xs text-mist">{step.text}</p>
            </Reveal>
          );
        })}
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

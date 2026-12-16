"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Fades and lifts its children into view as the visitor scrolls. A few lines
 * of IntersectionObserver and CSS (.reveal in globals.css) instead of an
 * animation library, to keep the page light on phones.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li";
}) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as;
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}s` } : undefined}>
      {children}
    </Tag>
  );
}

export function SectionHeading({
  kicker,
  title,
  body,
  align = "center",
}: {
  kicker: string;
  title: string;
  body?: string;
  align?: "center" | "left";
}) {
  const center = align === "center";
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-magenta-soft">
        <span className="h-px w-6 bg-magenta-light" aria-hidden />
        {kicker}
      </p>
      <h2 className="font-display text-3xl leading-tight font-bold text-balance sm:text-4xl md:text-5xl">
        <span className="text-metal">{title}</span>
      </h2>
      {body ? <p className="mt-4 text-base leading-relaxed text-mist sm:text-lg">{body}</p> : null}
    </Reveal>
  );
}

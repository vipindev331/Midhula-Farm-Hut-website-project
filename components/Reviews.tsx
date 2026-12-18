"use client";

import { useRef, type CSSProperties } from "react";
import { allReviewsUrl, overall, reviews, type Review } from "@/content/reviews";
import { useLang } from "@/lib/language";
import { Button } from "./Button";
import { ArrowIcon, GoogleIcon, StarIcon } from "./Icons";
import { Reveal, SectionHeading } from "./Reveal";

function ReviewCard({ review }: { review: Review }) {
  const { t } = useLang();
  const { color } = review;
  return (
    <article
      style={{ "--accent": color } as CSSProperties}
      className="card relative isolate flex h-full flex-col overflow-hidden rounded-3xl p-6 transition-all duration-500 hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--accent)_40%,transparent)] hover:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.6)] xl:p-5"
    >
      {/* soft glow in the corner */}
      <span
        aria-hidden
        className="absolute -top-20 -right-20 -z-10 h-48 w-48 rounded-full opacity-15 blur-3xl"
        style={{ background: color }}
      />

      <header className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-lg font-bold text-pond ring-2 ring-[color-mix(in_srgb,var(--accent)_35%,transparent)] ring-offset-2 ring-offset-surface"
          style={{ background: color }}
        >
          {review.name.charAt(0)}
        </span>
        <span className="min-w-0">
          <span className="block font-display font-semibold text-silver">{review.name}</span>
          <span className="block text-xs leading-snug text-mist">{review.note}</span>
        </span>
      </header>

      <div className="mt-5 flex items-center justify-between">
        <span role="img" aria-label={t.reviews.stars.replace("{n}", String(review.rating))} className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <StarIcon
              key={n}
              width={18}
              height={18}
              className={`${n <= review.rating ? "text-[#f2c85a]" : "text-line"}`}
            />
          ))}
        </span>
        {/* quote mark in the card's colour */}
        <span
          aria-hidden
          className="-my-4 translate-y-3 font-display text-6xl leading-none font-bold opacity-30"
          style={{ color }}
        >
          &rdquo;
        </span>
      </div>

      <blockquote className="mt-4 flex-1">
        <p className="leading-relaxed text-silver xl:text-[0.95rem]">{review.text}</p>
      </blockquote>

      {review.url ? (
        <div className="mt-6 flex justify-center border-t border-line pt-5">
          <Button href={review.url} variant="outline" size="sm" aria-label={`${t.reviews.see}: ${review.name}`}>
            {t.reviews.see}
            <ArrowIcon width={16} height={16} />
          </Button>
        </div>
      ) : null}
    </article>
  );
}

/** The farm's overall Google rating: 4.7, five stars (the last one partly filled) and the review count. */
function OverallRating() {
  const { t } = useLang();
  const { rating, count } = overall;
  const label = t.reviews.overall.replace("{r}", String(rating)).replace("{n}", String(count));
  return (
    <a
      href={allReviewsUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="group/o mx-auto flex w-fit flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-line bg-surface/70 px-6 py-3 transition-colors hover:border-[#f2c85a]/40"
    >
      <GoogleIcon width={26} height={26} />
      <span className="font-display text-4xl leading-none text-silver">{rating.toFixed(1)}</span>
      <span aria-hidden className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => {
          const fill = Math.max(0, Math.min(1, rating - (n - 1))); // 1 = full, 0.7 = 70%, 0 = empty
          return (
            <span key={n} className="relative inline-block h-6 w-6">
              <StarIcon width={24} height={24} className="absolute inset-0 text-[#9aa0a6]" />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <StarIcon width={24} height={24} className="text-[#fbbc04]" />
              </span>
            </span>
          );
        })}
      </span>
      <span className="text-mist transition-colors group-hover/o:text-silver">
        {t.reviews.count.replace("{n}", String(count))}
      </span>
    </a>
  );
}

/** Customer reviews in one row: all five side by side on desktop; swipe (and arrows on tablets) below that. */
export function Reviews() {
  const { t } = useLang();
  const row = useRef<HTMLUListElement>(null);
  if (reviews.length === 0) return null;
  const scroll = (dir: 1 | -1) => {
    const el = row.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const arrow =
    "hidden h-11 w-11 shrink-0 place-items-center rounded-full bg-surface text-silver ring-1 ring-line transition-colors hover:text-magenta-light sm:grid xl:hidden";
  return (
    <section id="reviews" className="relative px-4 py-16 sm:px-6 md:py-24">
      <SectionHeading kicker={t.reviews.kicker} title={t.reviews.title} />

      <Reveal className="mt-8">
        <OverallRating />
      </Reveal>

      <Reveal className="mx-auto mt-12 flex max-w-[90rem] items-center gap-3">
        <button type="button" onClick={() => scroll(-1)} aria-label={t.reviews.prev} className={arrow}>
          <ArrowIcon className="rotate-180" />
        </button>
        <ul
          ref={row}
          className="-mx-4 flex flex-1 snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pt-3 pb-6 [scrollbar-width:thin] sm:mx-0 sm:scroll-px-0 sm:px-0 xl:grid xl:grid-cols-5 xl:overflow-visible xl:pt-3 xl:pb-0"
        >
          {reviews.map((review) => (
            <li key={review.name} className="w-[90%] max-w-md shrink-0 snap-start sm:w-96 xl:w-auto xl:max-w-none">
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => scroll(1)} aria-label={t.reviews.next} className={arrow}>
          <ArrowIcon />
        </button>
      </Reveal>

      <Reveal className="mt-10 flex justify-center">
        {/* Google-style button: white, the "G" logo and Google's grey text */}
        <a
          href={allReviewsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group/g inline-flex items-center gap-3 rounded-full border border-[#dadce0] bg-white py-2.5 pr-6 pl-3 font-medium text-[#3c4043] shadow-[0_1px_2px_rgba(60,64,67,0.3),0_1px_3px_1px_rgba(60,64,67,0.15)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#f8f9fa] hover:shadow-[0_1px_3px_rgba(60,64,67,0.3),0_4px_8px_3px_rgba(60,64,67,0.15)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4285F4]"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white">
            <GoogleIcon width={22} height={22} />
          </span>
          {t.reviews.seeAll}
          <ArrowIcon
            width={18}
            height={18}
            className="text-[#4285F4] transition-transform duration-300 group-hover/g:translate-x-1"
          />
        </a>
      </Reveal>
    </section>
  );
}

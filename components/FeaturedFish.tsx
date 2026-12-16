"use client";

import Link from "next/link";
import type { Fish } from "@/content/fish";
import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { FishArt } from "./FishArt";
import { FishCard } from "./FishCard";
import { ArrowIcon, WhatsAppIcon } from "./Icons";
import { Reveal, SectionHeading } from "./Reveal";

export function FeaturedFish({ fish: featuredFish }: { fish: Fish[] }) {
  const { t } = useLang();
  const { whatsappLink } = useSite();
  return (
    <section id="fish" className="relative px-4 py-16 sm:px-6 md:py-24">
      <SectionHeading kicker={t.fish.kicker} title={t.fish.title} body={t.fish.body} />

      {featuredFish.length === 0 ? (
        <Reveal className="card mx-auto mt-14 flex max-w-2xl flex-col items-center gap-6 rounded-3xl px-6 py-10 text-center">
          <FishArt art={{ kind: "fry" }} className="h-24 w-48" />
          <p className="text-mist sm:text-lg">{t.fish.empty}</p>
          <Button href={whatsappLink()}>
            <WhatsAppIcon />
            {t.order}
          </Button>
        </Reveal>
      ) : (
      <ul className="mx-auto mt-14 flex max-w-7xl flex-wrap justify-center gap-5">
        {featuredFish.map((fish, i) => {
          return (
            <Reveal
              as="li"
              key={fish.slug}
              delay={(i % 4) * 0.07}
              className="w-full min-[480px]:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]"
            >
              <FishCard fish={fish} />
            </Reveal>
          );
        })}
      </ul>
      )}

      {featuredFish.length > 0 ? (
        <Reveal className="mt-12 flex justify-center">
          <Link href="/products" className="btn btn-outline px-6 py-3.5">
            {t.fish.viewAll}
            <ArrowIcon width={18} height={18} />
          </Link>
        </Reveal>
      ) : null}
    </section>
  );
}

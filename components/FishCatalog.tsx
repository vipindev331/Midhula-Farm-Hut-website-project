"use client";

import { useMemo, useState } from "react";
import type { Fish } from "@/content/fish";
import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import type { Group } from "@/lib/products";
import { Button } from "./Button";
import { FishArt } from "./FishArt";
import { FishCard } from "./FishCard";
import { Reveal } from "./Reveal";
import { WhatsAppIcon } from "./Icons";

/** Every product, with category chips and a search box. */
export function FishCatalog({ fish, groups }: { fish: Fish[]; groups: Group[] }) {
  const { t, lang } = useLang();
  const { whatsappLink } = useSite();
  const [group, setGroup] = useState("");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fish.filter(
      (f) =>
        (!group || f.group?.slug === group) &&
        (!q || f.name.en.toLowerCase().includes(q) || f.name.ml.toLowerCase().includes(q)),
    );
  }, [fish, group, query]);

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
      active ? "border-magenta/70 bg-magenta/80 text-white" : "border-line bg-surface text-mist hover:border-mist hover:text-silver"
    }`;

  return (
    <section className="px-4 py-10 sm:px-6 md:py-14">
      <div className="mx-auto max-w-7xl">
        <h1 className="load-in font-display text-4xl font-bold sm:text-5xl">
          <span className="text-metal">{t.fish.allTitle}</span>
        </h1>
        <p className="load-in load-in-1 mt-3 max-w-2xl text-mist sm:text-lg">{t.fish.allBody}</p>

        {fish.length === 0 ? (
          <div className="card mx-auto mt-12 flex max-w-2xl flex-col items-center gap-6 rounded-3xl px-6 py-10 text-center">
            <FishArt art={{ kind: "fry" }} className="h-24 w-48" />
            <p className="text-mist sm:text-lg">{t.fish.empty}</p>
            <Button href={whatsappLink()}>
              <WhatsAppIcon />
              {t.order}
            </Button>
          </div>
        ) : (
          <>
            <div className="load-in load-in-2 mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div role="group" aria-label="Category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0">
                <button type="button" aria-pressed={!group} onClick={() => setGroup("")} className={chip(!group)}>
                  {t.fish.all}
                </button>
                {groups.map((g) => (
                  <button
                    key={g.slug}
                    type="button"
                    aria-pressed={group === g.slug}
                    onClick={() => setGroup(g.slug)}
                    className={chip(group === g.slug)}
                  >
                    {g[lang]}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.fish.search}
                aria-label={t.fish.search}
                className="w-full rounded-full border border-line bg-surface px-5 py-2.5 text-sm text-silver placeholder:text-mist focus:border-magenta-light focus:outline-none lg:w-72"
              />
            </div>

            <p className="mt-6 text-sm text-mist" aria-live="polite">
              {t.fish.count.replace("{n}", String(shown.length))}
            </p>

            {shown.length === 0 ? (
              <p className="card mt-4 rounded-2xl p-8 text-center text-mist">{t.fish.none}</p>
            ) : (
              <ul className="mt-4 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
                {/* each card fades up as it scrolls into view, a row at a time */}
                {shown.map((f, i) => (
                  <Reveal as="li" key={f.slug} delay={(i % 4) * 0.06}>
                    <FishCard fish={f} />
                  </Reveal>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import type { FishArt as Art } from "@/content/fish";
import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { FishArt } from "./FishArt";
import { InstagramColorIcon, InstagramIcon } from "./Icons";
import { Reveal, SectionHeading } from "./Reveal";

// Drawings for tiles that have no photo yet (add photos in admin → Instagram)
const tileArt: Art[] = [
  { kind: "guppy", body: ["#dfe8f7", "#4b7fe0"], tail: ["#6fa0ff", "#2f6fd6", "#14306b"], pattern: "spots" },
  { kind: "guppy", body: ["#ffffff", "#f6c9c9"], tail: ["#ffffff", "#ff6b6b", "#d6338f"], pattern: "mosaic" },
  { kind: "food" },
  { kind: "guppy", body: ["#fff3cf", "#f2b632"], tail: ["#ffd76a", "#e39a12", "#8a5300"] },
  { kind: "swordtail", body: ["#ffb4a1", "#e0402a"], tail: ["#ff7a4d", "#d6331a", "#1a0a08"] },
  { kind: "guppy", body: ["#f4d6dc", "#e0344f"], tail: ["#ff4d5e", "#c4102e", "#6d0718"] },
];

export function InstagramGrid() {
  const { t } = useLang();
  const { site, instagramPosts } = useSite();
  if (instagramPosts.length === 0) return null;
  return (
    <section id="instagram" className="relative px-4 py-16 sm:px-6 md:py-24">
      <SectionHeading kicker={t.instagram.kicker} title={t.instagram.title} body={t.instagram.body} />

      <ul className="mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {instagramPosts.map((post, i) => (
          <Reveal as="li" key={i} delay={(i % 3) * 0.07}>
            <a
              href={post.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.instagram.view}: ${post.alt}`}
              className="group relative block aspect-square overflow-hidden rounded-2xl border border-line"
              style={{
                background: `radial-gradient(90% 90% at 30% 20%, ${post.tone}66, transparent 70%), radial-gradient(80% 80% at 80% 90%, ${post.tone}33, transparent 70%), #111118`,
              }}
            >
              {post.image ? (
                <Image
                  src={post.image}
                  alt={post.alt}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <>
                  <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
                    <g fill="none" stroke="#fff" strokeOpacity="0.1">
                      <circle className="pond-ring" style={{ animationDelay: `${-i * 0.7}s` }} cx="50" cy="62" r="18" />
                      <circle cx="50" cy="62" r="30" />
                    </g>
                  </svg>
                  <FishArt
                    art={tileArt[i % tileArt.length]}
                    className="absolute inset-x-[10%] top-[18%] h-[60%] w-[80%] transition-transform duration-700 group-hover:scale-110"
                  />
                </>
              )}
              <span className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 via-black/0 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="text-xs font-medium text-white">{t.instagram.view}</span>
                <InstagramIcon className="text-white" />
              </span>
              <InstagramIcon className="absolute top-3 right-3 text-white/70" width={18} height={18} />
            </a>
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-10 flex justify-center">
        <Button href={site.instagram.url} variant="outline">
          <InstagramColorIcon />
          {t.instagram.follow} · {site.instagram.handle}
        </Button>
      </Reveal>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";
import type { Video } from "@/content/videos";
import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { PlayIcon, YouTubeIcon } from "./Icons";
import { Reveal, SectionHeading } from "./Reveal";

/** Shows a thumbnail first and loads the YouTube player only when tapped. */
function VideoCard({ video, index }: { video: Video; index: number }) {
  const { t, lang } = useLang();
  const { site } = useSite();
  const [playing, setPlaying] = useState(false);
  const title = video.title[lang];
  const tones = ["#a0106e", "#2f6fd6", "#3daa4f"];

  const poster = (
    <>
      {video.id ? (
        <Image
          src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover opacity-80 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(80% 80% at 70% 30%, ${tones[index % 3]}55, transparent 70%), linear-gradient(160deg, #1a1a24, #0b0b10)`,
          }}
        />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
      <span className="absolute top-1/2 left-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-magenta text-white shadow-[0_0_24px_-8px_rgba(214,51,143,0.45)] transition-transform duration-300 group-hover:scale-110">
        <PlayIcon width={26} height={26} className="translate-x-0.5" />
      </span>
      <span lang={lang} className="absolute inset-x-0 bottom-0 p-4 text-left font-display text-base font-semibold text-white">
        {title}
      </span>
    </>
  );

  return (
    <div className="card group relative aspect-video overflow-hidden rounded-2xl">
      {!video.id ? (
        <a
          href={site.youtube.url || undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0"
          aria-label={`${t.videos.watch}: ${title}`}
        >
          {poster}
        </a>
      ) : playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="absolute inset-0 cursor-pointer"
          aria-label={`${t.videos.play}: ${title}`}
        >
          {poster}
        </button>
      )}
    </div>
  );
}

export function YouTubeSection() {
  const { t } = useLang();
  const { site, videos } = useSite();
  return (
    <section id="videos" className="relative px-4 py-16 sm:px-6 md:py-24">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full"
        style={{ background: "radial-gradient(60% 50% at 50% 40%, rgba(47,111,214,0.1), transparent 70%)" }}
        aria-hidden
      />
      <SectionHeading kicker={t.videos.kicker} title={t.videos.title} body={t.videos.body} />
      {/* with no videos added, the Videos link in the header still lands on the channel button */}
      {videos.length ? (
      <div className="mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-3">
        {videos.map((video, i) => (
          <Reveal key={i} delay={i * 0.08}>
            <VideoCard video={video} index={i} />
          </Reveal>
        ))}
      </div>
      ) : null}
      <Reveal className="mt-10 flex justify-center">
        <Button href={site.youtube.url} variant="outline">
          <YouTubeIcon className="text-[#ff4d5e]" />
          {t.videos.channel} · {site.youtube.handle}
        </Button>
      </Reveal>
    </section>
  );
}

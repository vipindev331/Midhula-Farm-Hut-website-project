"use client";

import { platformNames, type SocialPlatform } from "@/content/site";
import { useLang } from "@/lib/language";
import {
  FacebookIcon,
  GlobeIcon,
  InstagramIcon,
  MailIcon,
  TelegramIcon,
  ThreadsIcon,
  WhatsAppIcon,
  XIcon,
  YouTubeIcon,
} from "./Icons";
import { LogoBadge } from "./LogoBadge";
import { Reveal } from "./Reveal";
import { useSite } from "./SiteProvider";

const icons: Record<SocialPlatform, typeof MailIcon> = {
  instagram: InstagramIcon,
  youtube: YouTubeIcon,
  facebook: FacebookIcon,
  whatsapp: WhatsAppIcon,
  telegram: TelegramIcon,
  x: XIcon,
  threads: ThreadsIcon,
  email: MailIcon,
  website: GlobeIcon,
};

export function Footer({ year }: { year: number }) {
  const { t } = useLang();
  const { site, socials: links, whatsappLink } = useSite();
  const socials = links
    .map((l) => ({
      href:
        l.platform === "whatsapp" && !l.url
          ? whatsappLink()
          : l.platform === "email" && !l.url.startsWith("mailto:")
            ? `mailto:${l.url}`
            : l.url,
      label: l.label || platformNames[l.platform],
      Icon: icons[l.platform],
    }))
    .filter((l) => l.href && l.href !== "mailto:");
  return (
    <footer className="relative border-t border-line bg-[#07070b] px-4 pt-16 pb-10 sm:px-6">
      {/* fades up as it scrolls into view */}
      <Reveal className="mx-auto flex max-w-7xl flex-col items-center gap-10 text-center md:flex-row md:items-start md:justify-between md:text-left">
        <div className="flex flex-col items-center gap-4 md:flex-row md:items-center">
          <LogoBadge size={140} />
          <div>
            <p className="font-display text-2xl font-bold text-silver">{site.name}</p>
            <p className="mt-1 text-mist">{site.tagline}</p>
            {site.email ? (
            <a
              href={`mailto:${site.email}`}
              className="mt-4 inline-flex items-center gap-2 text-sm text-mist transition-colors hover:text-magenta-soft"
            >
              <MailIcon width={18} height={18} />
              {site.email}
            </a>
            ) : null}
          </div>
        </div>

        {socials.length ? (
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-mist uppercase">{t.footer.follow}</p>
          <ul className="mt-4 flex flex-wrap justify-center gap-3 md:justify-start">
            {socials.map(({ href, label, Icon }, i) => (
              <li key={`${label}-${i}`}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid h-12 w-12 place-items-center rounded-full border border-line bg-surface text-silver transition-all hover:border-magenta-light hover:text-white hover:shadow-[0_0_14px_-6px_rgba(214,51,143,0.35)]"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>
        ) : null}
      </Reveal>
      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-line pt-6 text-xs text-mist sm:flex-row">
        <p>
          © {year} {site.name}. {t.footer.rights}
        </p>
        <p>{site.address.lines[1] ?? site.address.lines[0]}</p>
      </div>
    </footer>
  );
}

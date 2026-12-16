"use client";

import { site } from "@/content/site";
import { useLang } from "@/lib/language";
import { whatsappLink } from "@/lib/whatsapp";
import { FacebookIcon, InstagramIcon, MailIcon, WhatsAppIcon, YouTubeIcon } from "./Icons";
import { LogoBadge } from "./LogoBadge";

export function Footer({ year }: { year: number }) {
  const { t } = useLang();
  const socials = [
    { href: site.instagram.url, label: "Instagram", Icon: InstagramIcon },
    { href: site.youtube.url, label: "YouTube", Icon: YouTubeIcon },
    { href: site.facebook.url, label: "Facebook", Icon: FacebookIcon },
    { href: whatsappLink(), label: "WhatsApp", Icon: WhatsAppIcon },
  ];
  return (
    <footer className="relative border-t border-line bg-[#07070b] px-4 pt-16 pb-10 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 text-center md:flex-row md:items-start md:justify-between md:text-left">
        <div className="flex flex-col items-center gap-4 md:flex-row md:items-center">
          <LogoBadge size={140} />
          <div>
            <p className="font-display text-2xl font-bold text-silver">{site.name}</p>
            <p className="mt-1 text-mist">{site.tagline}</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-4 inline-flex items-center gap-2 text-sm text-mist transition-colors hover:text-magenta-soft"
            >
              <MailIcon width={18} height={18} />
              {site.email}
            </a>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-mist uppercase">{t.footer.follow}</p>
          <ul className="mt-4 flex gap-3">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid h-12 w-12 place-items-center rounded-full border border-line bg-surface text-silver transition-all hover:border-magenta-light hover:text-white hover:shadow-[0_0_24px_-6px_rgba(214,51,143,0.8)]"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-line pt-6 text-xs text-mist sm:flex-row">
        <p>
          © {year} {site.name}. {t.footer.rights}
        </p>
        <p>{site.address.lines[1]}</p>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { useLang } from "@/lib/language";
import { useSite } from "./SiteProvider";
import { Button } from "./Button";
import { CartButton } from "./CartButton";
import { CartDrawer } from "./CartDrawer";
import { LanguageToggle } from "./LanguageToggle";
import { LogoBadge } from "./LogoBadge";
import { WhatsAppIcon } from "./Icons";

export function Navbar() {
  const { t } = useLang();
  const { whatsappLink } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // On the homepage, scroll to the section on every click, even when the
  // address already shows it (Next.js skips the scroll for the same URL).
  // On other pages the link navigates to the homepage section as usual.
  const goTo = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    const wasOpen = open;
    setOpen(false);
    if (pathname !== "/") return;
    const id = href === "/" ? "top" : href.startsWith("/#") ? href.slice(2) : null;
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    if (window.location.pathname + window.location.hash !== href) window.history.pushState(null, "", href);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    const scroll = () => target.scrollIntoView({ behavior, block: "start" });
    // wait for the phone menu to close and unlock scrolling first
    if (wasOpen) requestAnimationFrame(() => requestAnimationFrame(scroll));
    else scroll();
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/#fish", label: t.nav.fish },
    { href: "/#farm", label: t.nav.farm },
    { href: "/#videos", label: t.nav.videos },
    { href: "/#reviews", label: t.nav.reviews },
    { href: "/#contact", label: t.nav.contact },
  ];

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-magenta focus:px-4 focus:py-2 focus:text-white"
      >
        {t.skip}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled || open ? "border-b border-line/70 bg-pond/80 backdrop-blur-xl" : "border-b border-transparent"
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:h-20">
          <Link href="/" onClick={(e) => goTo(e, "/")} className="flex shrink-0 items-center gap-2.5 sm:gap-3" aria-label="Midhula Farm Hut, home">
            <LogoBadge size={44} className="md:hidden" />
            <LogoBadge size={52} className="hidden md:block" />
            <span lang="en" className="font-display leading-none">
              <span className="block text-base font-bold tracking-wide text-silver md:text-lg">MIDHULA</span>
              <span className="block text-[0.7rem] font-semibold tracking-[0.2em] whitespace-nowrap text-mist min-[400px]:tracking-[0.32em]">FARM HUT</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-5 lg:flex xl:gap-8">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={(e) => goTo(e, l.href)}
                  className="relative text-sm font-medium whitespace-nowrap text-mist transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-magenta-light after:transition-all hover:text-silver hover:after:w-full"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden lg:block">
              <LanguageToggle />
            </div>
            <Button href={whatsappLink()} size="sm" className="hidden whitespace-nowrap md:inline-flex" aria-label={t.order}>
              <WhatsAppIcon width={18} height={18} />
              <span className="xl:hidden">WhatsApp</span>
              <span className="hidden xl:inline">{t.order}</span>
            </Button>
            <CartButton />
            <button
              type="button"
              className="relative grid h-11 w-11 place-items-center rounded-full border border-line bg-surface/70 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.close : t.menu}
              onClick={() => setOpen((o) => !o)}
            >
              <span className={`absolute h-0.5 w-5 bg-silver transition-transform ${open ? "rotate-45" : "-translate-y-1.5"}`} />
              <span className={`absolute h-0.5 w-5 bg-silver transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`absolute h-0.5 w-5 bg-silver transition-transform ${open ? "-rotate-45" : "translate-y-1.5"}`} />
            </button>
          </div>
        </nav>
      </header>

      {/* full-screen menu on phones and tablets */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 flex flex-col bg-pond px-6 pt-24 pb-10 transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
        aria-hidden={!open}
        inert={!open}
      >
        <ul className="flex flex-col gap-2">
          {links.map((l, i) => (
            <li
              key={l.href}
              className={`transition-all duration-500 ${open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
              style={{ transitionDelay: open ? `${80 + i * 60}ms` : "0ms" }}
            >
              <Link
                href={l.href}
                onClick={(e) => goTo(e, l.href)}
                className="block border-b border-line py-4 font-display text-3xl font-bold text-silver"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-4">
          <LanguageToggle size="sm" className="self-start" />
          <Button href={whatsappLink()} size="lg" className="w-full">
            <WhatsAppIcon />
            {t.order}
          </Button>
        </div>
      </div>

      <CartDrawer />
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoBadge } from "@/components/LogoBadge";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/site", label: "Site details" },
  { href: "/admin/farm", label: "Farm photos" },
  { href: "/admin/instagram", label: "Instagram" },
  { href: "/admin/youtube", label: "YouTube" },
  { href: "/admin/follow", label: "Follow us" },
];

/**
 * One row on wide screens; below 1280px the links, account and sign out
 * move into a menu so nothing wraps or overflows.
 */
export function AdminHeader({ email, signOut }: { email: string; signOut: () => Promise<void> }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  // links close the menu when tapped; Escape closes it too
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const signOutForm = (className: string) => (
    <form action={signOut}>
      <button type="submit" title={`Signed in as ${email}`} className={className}>
        Sign out
      </button>
    </form>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-pond/95">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 sm:px-6">
        <Link href="/admin" className="flex shrink-0 items-center gap-2.5">
          <LogoBadge size={36} />
          <span className="font-display text-sm leading-tight font-bold">
            MIDHULA
            <span className="block text-[0.65rem] font-semibold tracking-[0.25em] text-mist">ADMIN</span>
          </span>
        </Link>

        {/* wide screens */}
        <nav aria-label="Admin" className="hidden min-w-0 flex-1 items-center gap-1 xl:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`rounded-full px-3 py-1.5 text-sm whitespace-nowrap transition-colors ${
                isActive(l.href) ? "bg-magenta text-white" : "text-mist hover:bg-surface hover:text-silver"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden shrink-0 items-center gap-3 text-sm xl:flex">
          <Link href="/" target="_blank" className="whitespace-nowrap text-mist hover:text-silver">
            View site ↗
          </Link>
          {signOutForm(
            "rounded-full border border-line px-3 py-1.5 whitespace-nowrap text-mist hover:border-magenta-light hover:text-silver",
          )}
        </div>

        {/* smaller screens: current page + menu button */}
        <span className="ml-auto truncate text-sm text-mist xl:hidden">
          {links.find((l) => isActive(l.href))?.label ?? ""}
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="admin-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-silver xl:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open ? (
        <div id="admin-menu" className="border-t border-line xl:hidden">
          <nav aria-label="Admin" className="mx-auto grid max-w-7xl gap-1 px-4 py-3 sm:grid-cols-2 sm:px-6">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-3 text-[0.95rem] transition-colors ${
                  isActive(l.href) ? "bg-magenta text-white" : "text-silver hover:bg-surface"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 border-t border-line px-4 py-3 text-sm sm:px-6">
            <span className="min-w-0 flex-1 truncate text-mist">{email}</span>
            <Link href="/" target="_blank" className="text-mist hover:text-silver">
              View site ↗
            </Link>
            {signOutForm("rounded-full border border-line px-4 py-2 text-silver hover:border-magenta-light")}
          </div>
        </div>
      ) : null}
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/site", label: "Site details" },
  { href: "/admin/instagram", label: "Instagram" },
  { href: "/admin/youtube", label: "YouTube" },
  { href: "/admin/follow", label: "Follow us" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
      {links.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors ${
              active ? "bg-magenta text-white" : "text-mist hover:bg-surface hover:text-silver"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

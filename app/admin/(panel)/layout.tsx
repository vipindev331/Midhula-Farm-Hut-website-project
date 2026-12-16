import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { LogoBadge } from "@/components/LogoBadge";
import { requireAdmin } from "@/lib/admin/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-pond/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <LogoBadge size={36} />
            <span className="font-display text-sm leading-tight font-bold">
              MIDHULA
              <span className="block text-[0.65rem] font-semibold tracking-[0.25em] text-mist">ADMIN</span>
            </span>
          </Link>
          <AdminNav />
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-mist md:inline">{admin.email}</span>
            <Link href="/" target="_blank" className="text-mist hover:text-silver">
              View site ↗
            </Link>
            <form action={logout}>
              <button type="submit" className="rounded-full border border-line px-3 py-1.5 text-mist hover:border-magenta-light hover:text-silver">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </>
  );
}

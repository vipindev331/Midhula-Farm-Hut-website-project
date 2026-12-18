// Small building blocks shared by the admin list pages.
import type { ReactNode } from "react";
import { DbError } from "@/lib/admin/db";

export const input =
  "w-full rounded-xl border border-line bg-pond px-3 py-2 text-sm text-silver placeholder:text-mist/60 focus:border-magenta-light focus:outline-none";

export const smallButton = "rounded-xl border border-line px-4 py-2 text-sm hover:border-magenta-light";
export const deleteButton = "rounded-xl border border-[#ff4d5e]/40 px-3 py-2 text-sm text-[#ff9aa4] hover:bg-[#ff4d5e]/10";

// List rows. Phones: ↑ ↓, photo and Delete on top, the fields full width below.
// Wide screens (1024px+): everything on one line.
export const row = "card grid grid-cols-[auto_1fr_auto] items-start gap-3 rounded-2xl p-4 lg:flex lg:items-end lg:gap-4";
export const rowTop = "card grid grid-cols-[auto_1fr_auto] items-start gap-3 rounded-2xl p-4 lg:flex lg:gap-4";
export const rowFields = "col-span-3 grid min-w-0 gap-3 lg:flex-1";
export const rowDelete = "col-start-3 row-start-1 flex items-center gap-3 justify-self-end";
export const rowThumb = "col-start-2 row-start-1";

export function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <p className="mt-1 max-w-3xl text-mist">{children}</p>
    </>
  );
}

export function Messages({ error, ok }: { error?: string; ok?: string }) {
  return (
    <>
      {error ? <p role="alert" className="mt-6 rounded-xl bg-[#ff4d5e]/12 px-4 py-2.5 text-sm text-[#ff9aa4]">{error}</p> : null}
      {ok ? <p role="status" className="mt-6 rounded-xl bg-leaf/12 px-4 py-2.5 text-sm text-[#8fe39b]">{ok}</p> : null}
    </>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mt-10 font-display text-xl font-semibold text-silver">{children}</h2>;
}

/** ↑ ↓ buttons; each posts to a bound server action. */
export function MoveButtons({
  up,
  down,
  first,
  last,
  name,
}: {
  up: () => Promise<void>;
  down: () => Promise<void>;
  first: boolean;
  last: boolean;
  name: string;
}) {
  const cls = "grid h-8 w-8 place-items-center rounded-lg border border-line text-mist hover:text-silver disabled:opacity-30";
  return (
    <div className="flex gap-1 lg:flex-col">
      <form action={up}>
        <button type="submit" disabled={first} aria-label={`Move ${name} up`} className={cls}>
          ↑
        </button>
      </form>
      <form action={down}>
        <button type="submit" disabled={last} aria-label={`Move ${name} down`} className={cls}>
          ↓
        </button>
      </form>
    </div>
  );
}

/** Loads admin data; explains how to fix a database that lacks the new tables. */
export async function loadOrExplain<T>(
  fn: () => Promise<T>,
  migration = "0004_site_content.sql",
): Promise<{ data: T } | { problem: string }> {
  try {
    return { data: await fn() };
  } catch (error) {
    if (error instanceof DbError && (error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message))) {
      return {
        problem:
          `The database does not have this section's table yet. In Supabase, open SQL Editor → New query, paste the file supabase/migrations/${migration}, and press Run. Then reload this page.`,
      };
    }
    throw error;
  }
}

export function Problem({ text }: { text: string }) {
  return <p role="alert" className="card mt-8 rounded-2xl p-5 text-sm text-[#ffe08a]">{text}</p>;
}

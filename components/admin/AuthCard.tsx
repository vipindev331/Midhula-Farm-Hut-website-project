import type { ReactNode } from "react";
import { LogoBadge } from "@/components/LogoBadge";

/** The centred card used by the sign-in and password pages. */
export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid min-h-svh place-items-center px-4 py-12">
      <div className="card w-full max-w-sm rounded-3xl p-8">
        <div className="flex flex-col items-center text-center">
          <LogoBadge size={96} />
          <h1 className="mt-5 font-display text-2xl font-bold text-silver">{title}</h1>
          <p className="mt-1 text-sm text-mist">Midhula Farm Hut</p>
        </div>
        {children}
      </div>
    </main>
  );
}

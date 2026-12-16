import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin · Midhula Farm Hut",
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-pond text-silver">{children}</div>;
}

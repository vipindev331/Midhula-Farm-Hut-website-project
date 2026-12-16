import { LoginForm } from "@/components/admin/LoginForm";
import { LogoBadge } from "@/components/LogoBadge";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="grid min-h-svh place-items-center px-4 py-12">
      <div className="card w-full max-w-sm rounded-3xl p-8">
        <div className="flex flex-col items-center text-center">
          <LogoBadge size={96} />
          <h1 className="mt-5 font-display text-2xl font-bold text-silver">Admin sign in</h1>
          <p className="mt-1 text-sm text-mist">Midhula Farm Hut</p>
        </div>
        <LoginForm next={next ?? "/admin"} />
      </div>
    </main>
  );
}

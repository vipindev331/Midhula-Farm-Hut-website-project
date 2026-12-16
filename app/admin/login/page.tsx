import Link from "next/link";
import { AuthCard } from "@/components/admin/AuthCard";
import { LoginForm } from "@/components/admin/LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const { next, reset } = await searchParams;
  return (
    <AuthCard title="Admin sign in">
      {reset ? (
        <p role="status" className="mt-6 rounded-xl bg-leaf/12 px-3.5 py-2.5 text-sm text-[#8fe39b]">
          Password changed. Sign in with your new password.
        </p>
      ) : null}
      <LoginForm next={next ?? "/admin"} />
      <p className="mt-5 text-center text-sm">
        <Link href="/admin/forgot-password" className="text-mist underline-offset-4 hover:text-silver hover:underline">
          Forgot password?
        </Link>
      </p>
    </AuthCard>
  );
}

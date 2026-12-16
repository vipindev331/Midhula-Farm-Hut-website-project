import Link from "next/link";
import { AuthCard } from "@/components/admin/AuthCard";
import { ForgotPasswordForm } from "@/components/admin/PasswordForms";

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password">
      <p className="mt-6 text-center text-sm text-mist">Enter your admin email. We send you a link to choose a new password.</p>
      <ForgotPasswordForm />
      <p className="mt-5 text-center text-sm">
        <Link href="/admin/login" className="text-mist underline-offset-4 hover:text-silver hover:underline">
          ← Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}

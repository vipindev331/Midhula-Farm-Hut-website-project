import Link from "next/link";
import { AuthCard } from "@/components/admin/AuthCard";
import { ResetPasswordForm } from "@/components/admin/PasswordForms";

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Choose a new password">
      <ResetPasswordForm />
      <p className="mt-5 text-center text-sm">
        <Link href="/admin/login" className="text-mist underline-offset-4 hover:text-silver hover:underline">
          ← Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}

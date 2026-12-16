"use client";

import Link from "next/link";
import { useActionState, useMemo, useSyncExternalStore } from "react";
import { forgotPassword, resetPassword } from "@/app/admin/actions";
import { Field, Notice, SubmitButton } from "./ui";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPassword, undefined);
  return (
    <form action={action} className="mt-6 space-y-4">
      <Field
        key={state?.email}
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        required
        autoFocus
        defaultValue={state?.email}
      />
      <Notice state={state} />
      <SubmitButton pending={pending} className="w-full">
        Send reset link
      </SubmitButton>
    </form>
  );
}

// The reset link from Supabase carries the login details after "#", which
// only the browser can read.
const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

export function ResetPasswordForm() {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
  const params = useMemo(() => new URLSearchParams(hash.replace(/^#/, "")), [hash]);
  const token = params.get("type") === "recovery" ? params.get("access_token") : null;
  const linkError = params.get("error_description");
  const [state, action, pending] = useActionState(resetPassword, undefined);

  if (!token) {
    return (
      <div className="mt-6 space-y-4 text-center text-sm">
        <p role="alert" className="rounded-xl bg-[#ff4d5e]/12 px-3.5 py-2.5 text-[#ff9aa4]">
          {linkError
            ? `${linkError.replace(/\+/g, " ")}.`
            : "Open this page from the password reset email."}
        </p>
        <Link href="/admin/forgot-password" className="btn btn-primary w-full px-5 py-2.5">
          Send a new reset link
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="access_token" value={token} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        autoFocus
        hint="At least 8 characters."
      />
      <Field label="New password again" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      <Notice state={state} />
      {state?.error && /expired|not valid/i.test(state.error) ? (
        <Link href="/admin/forgot-password" className="block text-center text-sm text-magenta-soft hover:underline">
          Send a new reset link
        </Link>
      ) : null}
      <SubmitButton pending={pending} className="w-full">
        Save new password
      </SubmitButton>
    </form>
  );
}

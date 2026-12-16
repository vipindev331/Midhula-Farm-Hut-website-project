"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { Field, Notice, SubmitButton } from "./ui";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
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
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <Notice state={state} />
      <SubmitButton pending={pending} className="w-full">
        Sign in
      </SubmitButton>
    </form>
  );
}

// Supabase Auth over its REST API. Shared by proxy.ts and the server code,
// so it must not import next/headers.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const ACCESS_COOKIE = "mfh_at";
export const REFRESH_COOKIE = "mfh_rt";
export const REFRESH_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type Session = { access_token: string; refresh_token: string; expires_in: number };

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/admin",
    maxAge,
  };
}

/** True when the JWT is missing, unreadable or expires within a minute. */
export function tokenExpired(token: string | undefined): boolean {
  if (!token) return true;
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(payload)) as { exp?: number };
    return !exp || exp * 1000 < Date.now() + 60_000;
  } catch {
    return true;
  }
}

async function tokenRequest(grant: string, body: object): Promise<Session | { error: string }> {
  const res = await fetch(`${url}/auth/v1/token?grant_type=${grant}`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: data.error_description || data.msg || data.message || `Sign-in failed (${res.status})` };
  return data as Session;
}

export const signInWithPassword = (email: string, password: string) =>
  tokenRequest("password", { email, password });

export const refreshSession = (refresh_token: string) => tokenRequest("refresh_token", { refresh_token });

export async function signOutToken(accessToken: string) {
  await fetch(`${url}/auth/v1/logout`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  }).catch(() => undefined);
}

/** Sets a new password for the user of a (recovery) access token. */
export async function updatePassword(accessToken: string, password: string): Promise<{ error?: string }> {
  const res = await fetch(`${url}/auth/v1/user`, {
    method: "PUT",
    headers: { apikey: key, Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
    cache: "no-store",
  });
  if (res.ok) return {};
  const data = await res.json().catch(() => ({}));
  return { error: data.msg || data.message || data.error_description || `Could not change the password (${res.status})` };
}

/** Emails a password reset link that opens `redirectTo`. */
export async function sendRecoveryEmail(email: string, redirectTo: string): Promise<{ error?: string }> {
  const res = await fetch(`${url}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
    cache: "no-store",
  });
  if (res.ok) return {};
  const data = await res.json().catch(() => ({}));
  return { error: data.msg || data.message || `Could not send the email (${res.status})` };
}

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, REFRESH_COOKIE, REFRESH_MAX_AGE, cookieOptions, type Session } from "./token";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export type Admin = { token: string; email: string };

export async function setSessionCookies(session: Session) {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, session.access_token, cookieOptions(session.expires_in));
  jar.set(REFRESH_COOKIE, session.refresh_token, cookieOptions(REFRESH_MAX_AGE));
}

export async function clearSessionCookies() {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, "", cookieOptions(0));
  jar.set(REFRESH_COOKIE, "", cookieOptions(0));
}

/** Checks a token with Supabase and confirms the user has the admin role. */
export async function verifyAdmin(token: string): Promise<Admin | null> {
  const auth = { apikey: key, Authorization: `Bearer ${token}` };
  const [userRes, profileRes] = await Promise.all([
    fetch(`${url}/auth/v1/user`, { headers: auth, cache: "no-store" }),
    fetch(`${url}/rest/v1/profiles?select=role`, { headers: auth, cache: "no-store" }),
  ]);
  if (!userRes.ok || !profileRes.ok) return null;
  const user = (await userRes.json()) as { email?: string };
  const profiles = (await profileRes.json()) as { role: string }[];
  if (profiles[0]?.role !== "admin") return null;
  return { token, email: user.email ?? "" };
}

/** The signed-in admin, or a redirect to the login page. proxy.ts keeps the token fresh. */
export async function requireAdmin(): Promise<Admin> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  const admin = token ? await verifyAdmin(token) : null;
  if (!admin) redirect("/admin/login");
  return admin;
}

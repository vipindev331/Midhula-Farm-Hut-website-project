import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
  cookieOptions,
  refreshSession,
  tokenExpired,
} from "@/lib/admin/token";

/**
 * Guards /admin: keeps the login fresh by refreshing an expiring access token,
 * and sends visitors without a session to the login page. The pages then
 * confirm the admin role with Supabase (lib/admin/auth.ts).
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // pages used without being signed in
  if (["/admin/login", "/admin/forgot-password", "/admin/reset-password"].includes(pathname)) return NextResponse.next();

  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!tokenExpired(access)) return NextResponse.next();

  const toLogin = () => {
    const login = new URL("/admin/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  };

  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refresh) return toLogin();

  const session = await refreshSession(refresh);
  if ("error" in session) return toLogin();

  // pass the new tokens to this render, and save them in the browser
  request.cookies.set(ACCESS_COOKIE, session.access_token);
  request.cookies.set(REFRESH_COOKIE, session.refresh_token);
  const response = NextResponse.next({ request });
  response.cookies.set(ACCESS_COOKIE, session.access_token, cookieOptions(session.expires_in));
  response.cookies.set(REFRESH_COOKIE, session.refresh_token, cookieOptions(REFRESH_MAX_AGE));
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};

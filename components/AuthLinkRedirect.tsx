"use client";

import { useEffect } from "react";

/**
 * Supabase sends password reset links to the site's address (often the
 * homepage) with the details after "#". Forward them to the reset page.
 */
export function AuthLinkRedirect() {
  useEffect(() => {
    const { hash, pathname } = window.location;
    if (pathname === "/admin/reset-password") return;
    if (/[#&]type=recovery\b/.test(hash) || /[#&]error_code=/.test(hash)) {
      window.location.replace(`/admin/reset-password${hash}`);
    }
  }, []);
  return null;
}

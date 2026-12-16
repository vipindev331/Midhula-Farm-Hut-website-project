"use client";

import { useState } from "react";
import { resizePhoto } from "@/lib/admin/resize";

/**
 * A file input for a form that posts to a server action. The chosen photo is
 * resized in the browser first, so uploads stay small and within the limit.
 */
export function PhotoInput({ name = "photo", maxSide = 1080 }: { name?: string; maxSide?: number }) {
  const [busy, setBusy] = useState(false);
  return (
    <span className="flex items-center gap-2">
      <input
        type="file"
        name={name}
        accept="image/jpeg,image/png,image/webp"
        className="block w-full text-sm text-mist file:mr-3 file:rounded-full file:border-0 file:bg-surface file:px-4 file:py-2 file:text-sm file:text-silver hover:file:bg-line"
        onChange={async (e) => {
          const input = e.currentTarget;
          const file = input.files?.[0];
          if (!file) return;
          setBusy(true);
          try {
            const blob = await resizePhoto(file, maxSide);
            const ext = blob.type === "image/webp" ? "webp" : "jpg";
            const resized = new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.${ext}`, { type: blob.type });
            const list = new DataTransfer();
            list.items.add(resized);
            input.files = list.files;
          } catch {
            // keep the original file; the server checks its size
          } finally {
            setBusy(false);
          }
        }}
      />
      {busy ? <span className="text-xs text-mist">Preparing…</span> : null}
    </span>
  );
}

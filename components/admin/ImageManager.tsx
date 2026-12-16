"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteImage, reorderImages, uploadImage } from "@/app/admin/actions";
import { Notice } from "./ui";

type Img = { id: string; url: string };
const MAX_SIDE = 1600;

/** Resizes a photo in the browser so uploads are small and pages load fast. */
async function resize(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  const webp = await encode("image/webp");
  // Safari cannot encode WebP and returns PNG instead; use JPEG there
  if (webp && webp.type === "image/webp") return webp;
  return (await encode("image/jpeg"))!;
}

export function ImageManager({ productId, images }: { productId: string; images: Img[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [order, setOrder] = useState(images);
  const [synced, setSynced] = useState(images);
  const [uploading, setUploading] = useState<{ name: string; preview: string }[]>([]);
  const [message, setMessage] = useState<{ error?: string; ok?: string }>();
  const [dragOver, setDragOver] = useState(false);
  const [dragging, setDragging] = useState<number | null>(null);
  const [busy, startTransition] = useTransition();

  // take the server's list after a refresh
  if (images !== synced) {
    setSynced(images);
    setOrder(images);
  }

  async function upload(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setMessage(undefined);
    setUploading(list.map((f) => ({ name: f.name, preview: URL.createObjectURL(f) })));
    let failed: string | undefined;
    for (const file of list) {
      try {
        const blob = await resize(file);
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        const form = new FormData();
        form.append("productId", productId);
        form.append("file", new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.${ext}`, { type: blob.type }));
        const result = await uploadImage(form);
        if (result?.error) failed = result.error;
      } catch {
        failed = `Could not read ${file.name}. Try a JPG or PNG photo.`;
      }
      setUploading((u) => u.slice(1));
    }
    setMessage(failed ? { error: failed } : { ok: list.length > 1 ? "Photos added." : "Photo added." });
    router.refresh();
  }

  function saveOrder(next: Img[]) {
    setOrder(next);
    startTransition(async () => {
      const result = await reorderImages(next.map((i) => i.id));
      setMessage(result);
    });
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= order.length || from === to) return;
    const next = [...order];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    saveOrder(next);
  }

  function remove(id: string) {
    if (!window.confirm("Delete this photo?")) return;
    startTransition(async () => {
      const result = await deleteImage(id);
      setMessage(result);
      if (!result?.error) setOrder((o) => o.filter((i) => i.id !== id));
    });
  }

  return (
    <div className="mt-4 space-y-4">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
        }}
        className={`grid w-full place-items-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
          dragOver ? "border-magenta-light bg-magenta/10" : "border-line hover:border-mist"
        }`}
      >
        <span className="text-sm text-silver">Drop photos here, or tap to choose</span>
        <span className="mt-1 text-xs text-mist">JPG, PNG or WebP. Resized before upload.</span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) upload(e.target.files);
          e.target.value = "";
        }}
      />

      <Notice state={message} />

      <ul className="grid grid-cols-2 gap-3">
        {order.map((img, i) => (
          <li
            key={img.id}
            draggable
            onDragStart={() => setDragging(i)}
            onDragEnd={() => setDragging(null)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (dragging !== null) move(dragging, i);
              setDragging(null);
            }}
            className={`group relative aspect-square cursor-grab overflow-hidden rounded-xl border bg-pond ${
              i === 0 ? "border-magenta-light" : "border-line"
            } ${dragging === i ? "opacity-40" : ""}`}
          >
            <Image src={img.url} alt="" fill sizes="190px" className="pointer-events-none object-cover" />
            {i === 0 ? (
              <span className="absolute top-2 left-2 rounded-full bg-magenta px-2 py-0.5 text-[0.7rem] text-white">Main</span>
            ) : null}
            <span className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/80 to-transparent p-2">
              <span className="flex gap-1">
                <button
                  type="button"
                  aria-label="Move earlier"
                  disabled={i === 0 || busy}
                  onClick={() => move(i, i - 1)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white disabled:opacity-30"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Move later"
                  disabled={i === order.length - 1 || busy}
                  onClick={() => move(i, i + 1)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white disabled:opacity-30"
                >
                  →
                </button>
              </span>
              <button
                type="button"
                aria-label="Delete photo"
                disabled={busy}
                onClick={() => remove(img.id)}
                className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-[#ff9aa4] disabled:opacity-30"
              >
                ✕
              </button>
            </span>
          </li>
        ))}
        {uploading.map((u) => (
          <li key={u.preview} className="relative aspect-square overflow-hidden rounded-xl border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a file being uploaded */}
            <img src={u.preview} alt="" className="h-full w-full object-cover opacity-40" />
            <span className="absolute inset-0 grid place-items-center text-xs text-silver">Uploading…</span>
          </li>
        ))}
      </ul>
      {order.length === 0 && uploading.length === 0 ? (
        <p className="text-sm text-mist">No photos yet. Until you add one, the homepage shows a drawing.</p>
      ) : null}
    </div>
  );
}

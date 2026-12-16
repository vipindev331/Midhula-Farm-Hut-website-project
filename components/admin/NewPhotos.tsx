"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Photos chosen while adding a product. They are uploaded after the product
 * is saved; the first one is shown on the homepage.
 */
export function NewPhotos({ files, onChange }: { files: File[]; onChange: (files: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const add = (list: FileList | null) => {
    const picked = [...(list ?? [])].filter((f) => TYPES.includes(f.type));
    if (picked.length) onChange([...files, ...picked]);
  };
  const remove = (i: number) => onChange(files.filter((_, k) => k !== i));
  const first = (i: number) => onChange([files[i], ...files.filter((_, k) => k !== i)]);

  return (
    <section aria-labelledby="new-photos">
      <h2 id="new-photos" className="text-sm font-medium text-silver">
        Photos
      </h2>
      <p className="mt-0.5 text-xs text-mist">The first photo is shown on the homepage. JPG, PNG or WebP.</p>

      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          add(e.dataTransfer.files);
        }}
        className={`mt-3 flex w-full flex-col items-center gap-1 rounded-2xl border-2 border-dashed px-4 py-7 text-center transition-colors ${
          dragging ? "border-magenta-light bg-magenta/10" : "border-line hover:border-mist"
        }`}
      >
        <span className="text-sm font-medium text-silver">Choose photos</span>
        <span className="text-xs text-mist">or drop them here</span>
      </button>
      <input
        ref={input}
        type="file"
        accept={TYPES.join(",")}
        multiple
        hidden
        onChange={(e) => {
          add(e.target.files);
          e.target.value = "";
        }}
      />

      {files.length ? (
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {files.map((f, i) => (
            <li key={previews[i]} className="relative aspect-square overflow-hidden rounded-xl border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a file not uploaded yet */}
              <img src={previews[i]} alt={f.name} className="h-full w-full object-cover" />
              {i === 0 ? (
                <span className="absolute bottom-1.5 left-1.5 rounded-full bg-magenta px-2 py-0.5 text-[0.65rem] font-semibold text-white">
                  Main
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => first(i)}
                  className="absolute bottom-1.5 left-1.5 rounded-full bg-pond/80 px-2 py-0.5 text-[0.65rem] text-silver hover:bg-pond"
                >
                  Make main
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove ${f.name}`}
                className="absolute top-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-pond/80 text-silver hover:bg-[#ff4d5e]/80"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

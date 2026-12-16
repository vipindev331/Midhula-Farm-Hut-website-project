"use client";

import type { AnchorHTMLAttributes, PointerEvent } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: "primary" | "outline";
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-3 text-[0.95rem]",
  lg: "px-7 py-4 text-base",
};

/** A link styled as a button, with a ripple where it is tapped. */
export function Button({ variant = "primary", size = "md", className = "", onPointerDown, children, ...rest }: Props) {
  const ripple = (e: PointerEvent<HTMLAnchorElement>) => {
    onPointerDown?.(e);
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const d = Math.max(rect.width, rect.height) * 2;
    const span = document.createElement("span");
    span.className = "ripple";
    span.style.width = span.style.height = `${d}px`;
    span.style.left = `${e.clientX - rect.left - d / 2}px`;
    span.style.top = `${e.clientY - rect.top - d / 2}px`;
    el.appendChild(span);
    span.addEventListener("animationend", () => span.remove());
  };

  if (!rest.href) return null; // e.g. a link not filled in yet in the admin panel

  const external = typeof rest.href === "string" && rest.href.startsWith("http");
  return (
    <a
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
      onPointerDown={ripple}
      className={`btn btn-${variant} ${sizes[size]} ${className}`}
    >
      {children}
    </a>
  );
}

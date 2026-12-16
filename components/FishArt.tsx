import { useId } from "react";
import type { FishArt as Art } from "@/content/fish";

/** Side-view fish drawings used until real photos arrive. Facing right. */
export function FishArt({ art, className = "" }: { art: Art; className?: string }) {
  const uid = useId().replace(/:/g, "");
  if (art.kind === "fry") return <FryArt className={className} />;
  if (art.kind === "food") return <FoodArt className={className} uid={uid} />;

  const sword = art.kind === "swordtail";
  const [b1, b2] = art.body;
  const [t1, t2, t3] = art.tail;
  const pattern = art.kind === "guppy" ? art.pattern : undefined;

  return (
    <svg viewBox="0 0 240 140" className={className} aria-hidden>
      <defs>
        <linearGradient id={`b-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={b2} />
          <stop offset="0.55" stopColor={b1} />
          <stop offset="1" stopColor={b1} stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id={`t-${uid}`} cx="1" cy="0.5" r="1.05">
          <stop offset="0" stopColor={t1} />
          <stop offset="0.55" stopColor={t2} />
          <stop offset="1" stopColor={t3} />
        </radialGradient>
        <linearGradient id={`f-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={t2} stopOpacity="0.95" />
          <stop offset="1" stopColor={t1} stopOpacity="0.5" />
        </linearGradient>
      </defs>

      <g className="fish-swim">
        {/* tail */}
        <g className="fish-tail">
          {sword ? (
            <path
              d="M88 70 C70 58 52 46 34 40 C40 56 40 72 34 86 L18 112 C50 104 72 88 88 76 Z"
              fill={`url(#t-${uid})`}
            />
          ) : (
            <path
              d="M92 70 C70 52 44 22 8 18 C22 48 22 92 8 122 C44 118 70 88 92 74 Z"
              fill={`url(#t-${uid})`}
            />
          )}
          <g stroke="#fff" strokeOpacity="0.18" strokeWidth="0.8" fill="none">
            {sword ? (
              <path d="M86 72 L40 46 M86 72 L38 64 M86 72 L38 80 M86 74 L26 106" />
            ) : (
              <path d="M90 72 L16 24 M90 72 L14 46 M90 72 L12 72 M90 72 L14 98 M90 72 L16 118" />
            )}
          </g>
          {pattern === "spots" ? (
            <g fill="#fff" fillOpacity="0.55">
              <circle cx="40" cy="44" r="2.2" /><circle cx="30" cy="70" r="2.6" /><circle cx="46" cy="92" r="2" />
              <circle cx="58" cy="60" r="1.8" /><circle cx="22" cy="100" r="2" /><circle cx="60" cy="80" r="1.6" />
              <circle cx="24" cy="40" r="1.8" />
            </g>
          ) : null}
          {pattern === "mosaic" ? (
            <g fill={t3} fillOpacity="0.55">
              <path d="M30 40 l10 6 -4 10 -10-4z" /><path d="M50 66 l12 4 -6 10 -9-6z" />
              <path d="M22 86 l11 2 -2 11 -11-3z" /><path d="M58 92 l8 4 -5 7 -6-5z" />
            </g>
          ) : null}
        </g>

        {/* dorsal fin */}
        <path
          d={sword ? "M112 56 C116 40 136 36 150 52 Z" : "M104 58 C104 30 128 26 150 52 Z"}
          fill={`url(#f-${uid})`}
        />
        {/* ventral fin */}
        <path d="M130 84 C126 98 118 104 112 102 C118 94 122 88 124 82 Z" fill={t2} fillOpacity="0.8" />

        {/* body */}
        <path
          d={
            sword
              ? "M84 70 C104 48 160 44 200 62 C206 66 206 74 200 78 C160 94 104 92 84 74 Z"
              : "M88 70 C110 46 160 44 196 64 C202 68 202 74 196 78 C160 96 110 94 88 74 Z"
          }
          fill={`url(#b-${uid})`}
        />
        {/* sheen */}
        <path
          d="M112 62 C140 52 170 54 188 64"
          stroke="#fff"
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        {/* gill and eye */}
        <path d="M172 60 C168 68 168 76 172 84" stroke="#000" strokeOpacity="0.18" strokeWidth="1.5" fill="none" />
        <circle cx="184" cy="68" r="5.2" fill="#0a0a0f" />
        <circle cx="185.8" cy="66.4" r="1.6" fill="#fff" />
      </g>
    </svg>
  );
}

function FryArt({ className }: { className: string }) {
  const fry = [
    { x: 40, y: 40, s: 1, d: "0s" },
    { x: 120, y: 30, s: 0.85, d: "-1.2s" },
    { x: 170, y: 72, s: 1.1, d: "-2.4s" },
    { x: 70, y: 92, s: 0.9, d: "-3.1s" },
    { x: 140, y: 108, s: 0.75, d: "-0.6s" },
    { x: 20, y: 76, s: 0.7, d: "-1.8s" },
  ];
  return (
    <svg viewBox="0 0 240 140" className={className} aria-hidden>
      {fry.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s})`}>
          <g className="fish-swim" style={{ animationDelay: f.d }}>
            <path d="M0 10 C6 4 10 4 14 10 C10 16 6 16 0 10 Z" fill="#7aa7f0" fillOpacity="0.55" />
            <path d="M12 10 C20 3 34 3 42 10 C34 17 20 17 12 10 Z" fill="#d9d9e0" fillOpacity="0.85" />
            <circle cx="36" cy="9" r="2.6" fill="#0a0a0f" />
            <circle cx="36.8" cy="8.2" r="0.8" fill="#fff" />
          </g>
        </g>
      ))}
    </svg>
  );
}

function FoodArt({ className, uid }: { className: string; uid: string }) {
  return (
    <svg viewBox="0 0 240 140" className={className} aria-hidden>
      <defs>
        <linearGradient id={`jar-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3a46" />
          <stop offset="0.5" stopColor="#6b6b7a" />
          <stop offset="1" stopColor="#2a2a33" />
        </linearGradient>
      </defs>
      <g className="fish-swim">
        <rect x="88" y="22" width="64" height="14" rx="4" fill="#d9d9e0" />
        <rect x="84" y="34" width="72" height="88" rx="10" fill={`url(#jar-${uid})`} />
        <rect x="84" y="56" width="72" height="40" fill="#a0106e" />
        <path d="M120 64 c-10 0-16 6-16 12 s6 12 16 12" stroke="#3daa4f" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M118 66 c8 2 12 6 12 10 s-4 8-12 10" stroke="#fff" strokeOpacity="0.85" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <g fill="#f2a65a">
        <rect x="40" y="80" width="7" height="5" rx="1" transform="rotate(20 40 80)" />
        <rect x="56" y="104" width="6" height="4" rx="1" transform="rotate(-30 56 104)" />
        <rect x="178" y="92" width="7" height="5" rx="1" transform="rotate(40 178 92)" />
      </g>
      <g fill="#3daa4f">
        <rect x="190" y="60" width="6" height="4" rx="1" transform="rotate(-15 190 60)" />
        <rect x="46" y="54" width="6" height="4" rx="1" transform="rotate(25 46 54)" />
      </g>
      <g fill="#ff6b6b">
        <circle cx="200" cy="112" r="2.2" /><circle cx="30" cy="104" r="2" /><circle cx="64" cy="76" r="1.8" />
        <circle cx="186" cy="40" r="1.8" />
      </g>
    </svg>
  );
}

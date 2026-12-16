import Image from "next/image";
import { useId } from "react";

/**
 * The MFH badge: metallic rim, "MIDHULA" and "FARM HUT" set on arcs, and the
 * monogram from the logo in the centre. The drip markers let the hero canvas
 * find where the blue drips end, so drops can fall from them.
 */
export function LogoBadge({
  size,
  priority = false,
  className = "",
  dripMarkers = false,
}: {
  size: number | string;
  priority?: boolean;
  className?: string;
  dripMarkers?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const dim = typeof size === "number" ? `${size}px` : size;
  const big = typeof size !== "number" || size > 120;
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: dim, height: dim }}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`rim-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.25" stopColor="#8d8d99" />
            <stop offset="0.5" stopColor="#f2f2f6" />
            <stop offset="0.75" stopColor="#6c6c78" />
            <stop offset="1" stopColor="#e6e6ec" />
          </linearGradient>
          <radialGradient id={`face-${id}`} cx="0.45" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#24242c" />
            <stop offset="1" stopColor="#0b0b10" />
          </radialGradient>
          <linearGradient id={`type-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#a6a6b2" />
          </linearGradient>
          {/* clockwise arc on the upper left: letters face outwards */}
          <path id={`top-${id}`} d="M 38.4 155.4 A 83 83 0 0 1 128.4 22" fill="none" />
          {/* anticlockwise arc on the lower right: letters face inwards */}
          <path id={`bot-${id}`} d="M 72.8 178.9 A 83.5 83.5 0 0 0 180.7 79.3" fill="none" />
        </defs>
        <circle cx="100" cy="100" r="98" fill={`url(#rim-${id})`} />
        <circle cx="100" cy="100" r="93" fill="#0a0a0f" />
        <circle cx="100" cy="100" r="91.5" fill={`url(#face-${id})`} stroke={`url(#rim-${id})`} strokeWidth="1.2" />
        {big ? (
          <g
            fill={`url(#type-${id})`}
            stroke="#000"
            strokeOpacity="0.5"
            strokeWidth="0.4"
            style={{ fontFamily: "var(--font-outfit), sans-serif", fontWeight: 800, letterSpacing: "1.5px" }}
          >
            <text fontSize="17">
              <textPath href={`#top-${id}`} startOffset="50%" textAnchor="middle" dominantBaseline="middle">
                MIDHULA
              </textPath>
            </text>
            <text fontSize="17">
              <textPath href={`#bot-${id}`} startOffset="50%" textAnchor="middle" dominantBaseline="middle">
                FARM HUT
              </textPath>
            </text>
          </g>
        ) : null}
      </svg>
      <div className="absolute" style={big ? { left: "31%", top: "22%", width: "39%", height: "50%" } : { left: "29%", top: "19%", width: "47%", height: "60%" }}>
        <Image
          src={big ? "/images/mfh-mark-600.webp" : "/images/mfh-mark-300.webp"}
          alt=""
          fill
          preload={priority}
          fetchPriority={priority ? "high" : undefined}
          sizes={big ? "(max-width: 768px) 40vw, 200px" : "64px"}
          className="object-contain"
        />
        {dripMarkers ? (
          <>
            <span data-drip className="absolute" style={{ left: "31%", top: "98%" }} />
            <span data-drip className="absolute" style={{ left: "53.5%", top: "98%" }} />
          </>
        ) : null}
      </div>
    </div>
  );
}

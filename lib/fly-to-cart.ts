"use client";

// "Add to cart" animation: only the fish. It swims from the button straight
// to the cart box at the right of the header (staying on screen), then dives
// into the cart's water, where it keeps swimming (components/CartButton.tsx).
// Plain DOM and the Web Animations API, no library.

export type FishColors = [body: string, tail: string];

/** Aquarium fish colours; each tap of "Add to cart" sends the next one. */
export const FISH_COLORS: FishColors[] = [
  ["#ff6fbf", "#a0106e"], // pink guppy
  ["#ffb347", "#e0402a"], // orange swordtail
  ["#6fa0ff", "#2f6fd6"], // blue guppy
  ["#ffd76a", "#e39a12"], // golden
  ["#7be0b0", "#1f9e6a"], // green
  ["#c9a2ff", "#7a3fd6"], // purple
  ["#ff7a7a", "#c4102e"], // red
  ["#8fe6ff", "#1a9bc4"], // cyan
];

let nextColor = 0;
function takeColor(): FishColors {
  const colors = FISH_COLORS[nextColor % FISH_COLORS.length];
  nextColor++;
  return colors;
}

/** What the landing events carry: which product, and the colour of its fish. */
export type FishLanding = { slug: string; colors: FishColors };

/** A small side-view fish facing right, as SVG markup. */
export function fishSvg([body, tail]: FishColors, size: number) {
  return `<svg viewBox="0 0 40 24" width="${size}" height="${(size * 24) / 40}" aria-hidden="true">
    <path d="M14 12 L2 3 Q5 12 2 21 Z" fill="${tail}" />
    <ellipse cx="24" cy="12" rx="13" ry="7.5" fill="${body}" />
    <path d="M20 5 Q25 1 29 5" fill="${tail}" opacity=".85" />
    <circle cx="31" cy="10" r="2" fill="#fff" /><circle cx="31.6" cy="10" r="1.05" fill="#0a0a0f" />
  </svg>`;
}

/** Tells the cart button that a fish has landed in its water (detail: FishLanding). */
export const LANDED_EVENT = "cart:landed";
/** Tells the cart button a fish is on its way (detail: FishLanding), so it waits to show it. */
export const INCOMING_EVENT = "cart:incoming";

function cartTarget(): HTMLElement | null {
  // the visible cart button (there may be more than one on the page)
  const all = document.querySelectorAll<HTMLElement>("[data-cart-target]");
  for (const el of all) if (el.getClientRects().length) return el;
  return null;
}

const easeInOut = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeIn = (t: number) => t * t;

/** Size of the fish while it swims to the cart, and once it is in the cart's water. */
const FLY_SIZE = 30;
const TANK_SIZE = 10;

export function flyToCart(from: HTMLElement, slug: string) {
  const target = cartTarget();
  const detail: FishLanding = { slug, colors: takeColor() };
  const landed = () => window.dispatchEvent(new CustomEvent(LANDED_EVENT, { detail }));
  if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    landed();
    return;
  }

  window.dispatchEvent(new CustomEvent(INCOMING_EVENT, { detail }));
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect(); // the cart's tank
  // the fish never goes above the top of the header
  const minY = FLY_SIZE / 2 + 4;
  const start = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
  const fromLeft = start.x <= b.left + b.width / 2;
  const surface = b.bottom - b.height * 0.55; // top of the cart's water
  const water = { x: b.left + b.width / 2, y: b.bottom - b.height * 0.25 }; // in the cart's water
  // just beside the tank at the water's surface, where the fish dives in
  const entry = { x: fromLeft ? b.left - 16 : b.right + 16, y: Math.max(minY, surface - 6) };
  // a gentle curve straight towards the tank
  const ctrl = {
    x: (start.x + entry.x) / 2,
    y: Math.max(minY, Math.min(start.y, entry.y) - Math.min(60, Math.abs(entry.x - start.x) * 0.15)),
  };
  const distance = Math.hypot(entry.x - start.x, entry.y - start.y);
  const swimTime = Math.min(1500, Math.max(1050, distance * 1.3));
  const diveTime = 520;
  const duration = swimTime + diveTime;
  const swimShare = swimTime / duration;

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:70;overflow:hidden";
  // outer: moves along the path; inner: turns to face where it is going
  const mover = document.createElement("div");
  mover.style.cssText = `position:absolute;left:0;top:0;width:${FLY_SIZE}px;height:${FLY_SIZE}px;margin:${-FLY_SIZE / 2}px 0 0 ${-FLY_SIZE / 2}px;display:grid;place-items:center`;
  const fish = document.createElement("div");
  fish.style.lineHeight = "0";
  fish.innerHTML = fishSvg(detail.colors, FLY_SIZE);
  mover.appendChild(fish);
  layer.appendChild(mover);
  document.body.appendChild(layer);

  const moves: Keyframe[] = [];
  const turns: Keyframe[] = [];
  const points: { x: number; y: number; offset: number; scale: number }[] = [];

  // 1. swim towards the tank, with a gentle side-to-side wiggle that settles near it
  const swimSteps = 40;
  for (let i = 0; i <= swimSteps; i++) {
    const t = easeInOut(i / swimSteps);
    const u = 1 - t;
    let x = u * u * start.x + 2 * u * t * ctrl.x + t * t * entry.x;
    let y = u * u * start.y + 2 * u * t * ctrl.y + t * t * entry.y;
    const dx = 2 * u * (ctrl.x - start.x) + 2 * t * (entry.x - ctrl.x);
    const dy = 2 * u * (ctrl.y - start.y) + 2 * t * (entry.y - ctrl.y);
    const len = Math.hypot(dx, dy) || 1;
    const wiggle = Math.sin(t * Math.PI * 3) * 7 * (1 - t);
    x += (-dy / len) * wiggle;
    y = Math.max(minY, y + (dx / len) * wiggle);
    const scale = i === 0 ? 0.6 : 1;
    points.push({ x, y, offset: (i / swimSteps) * swimShare, scale });
  }
  // 2. dive into the water: a short downward curve into the tank, shrinking to
  //    the size of the fish already swimming there
  const diveSteps = 14;
  const diveCtrl = { x: (entry.x + water.x) / 2, y: entry.y - 4 };
  for (let i = 1; i <= diveSteps; i++) {
    const t = easeIn(i / diveSteps);
    const u = 1 - t;
    points.push({
      x: u * u * entry.x + 2 * u * t * diveCtrl.x + t * t * water.x,
      y: u * u * entry.y + 2 * u * t * diveCtrl.y + t * t * water.y,
      offset: swimShare + (i / diveSteps) * (1 - swimShare),
      scale: 1 - (1 - TANK_SIZE / FLY_SIZE) * Math.min(1, t * 1.2),
    });
  }

  points.forEach((p, i) => {
    moves.push({ transform: `translate(${p.x}px, ${p.y}px) scale(${p.scale})`, offset: p.offset });
    // face the direction of travel
    const q = points[Math.min(i + 1, points.length - 1)];
    const r = points[Math.max(i - 1, 0)];
    const angle = (Math.atan2(q.y - r.y, q.x - r.x) * 180) / Math.PI;
    const flip = Math.abs(angle) > 90 ? -1 : 1;
    turns.push({ transform: `rotate(${flip === 1 ? angle : angle - 180}deg) scaleX(${flip})`, offset: p.offset });
  });

  const flight = mover.animate(moves, { duration, easing: "linear", fill: "forwards" });
  fish.animate(turns, { duration, easing: "linear", fill: "forwards" });

  flight.finished.then(() => {
    landed();
    layer.remove();
  });
}

"use client";

import { useEffect, useRef } from "react";

/*
 * Night Pond: blue drops fall from the logo's drips, ripple on the water and
 * turn into glowing guppies. Fish swim away from the cursor or finger, and a
 * tap on the water drops in a new fish.
 *
 * Kept light for budget phones: a 2D canvas, a capped fish count, pre-rendered
 * glow sprites, and the loop pauses when the hero is off screen or the tab is
 * hidden. With "reduce motion" on, it draws one still frame.
 */

type Palette = { tail: [string, string]; body: string; glow: string; sprite?: HTMLCanvasElement };

const PALETTES: Palette[] = [
  { tail: ["#ff6fbf", "#a0106e"], body: "#f3d9ea", glow: "214,51,143" },
  { tail: ["#8fb6ff", "#2f6fd6"], body: "#dfe8fb", glow: "47,111,214" },
  { tail: ["#9ff0a9", "#3daa4f"], body: "#e2f5e5", glow: "61,170,79" },
  { tail: ["#ffd76a", "#e39a12"], body: "#fff3d6", glow: "242,182,50" },
  { tail: ["#ff8a95", "#d81f3c"], body: "#fde0e3", glow: "255,77,94" },
];

type Fish = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  wander: number;
  speed: number;
  size: number;
  grow: number;
  alpha: number;
  phase: number;
  dying: boolean;
  pal: Palette;
};
type Ripple = { x: number; y: number; age: number; delay: number; max: number };
type Drop = { x: number; y: number; vy: number; targetY: number };
type Mote = { x: number; y: number; r: number; vy: number; a: number };
type Pending = { x: number; y: number; at: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeSprite(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${rgb},0.55)`);
  grad.addColorStop(0.4, `rgba(${rgb},0.18)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

export function HeroPond({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const host = canvas.closest("section") ?? canvas.parentElement!;

    PALETTES.forEach((p) => (p.sprite ??= makeSprite(p.glow)));
    const dropSprite = makeSprite("122,167,240");

    let w = 0;
    let h = 0;
    let dpr = 1;
    let fish: Fish[] = [];
    let ripples: Ripple[] = [];
    let drops: Drop[] = [];
    let motes: Mote[] = [];
    let pending: Pending[] = [];
    let now = 0;
    let nextDrip = 0.6;
    let nextAmbient = 4;
    let dripSide = 0;
    const pointer = { x: -9999, y: -9999, active: false };

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reduceQuery.matches;
    const maxFish = () => (w < 640 ? 7 : 12);

    function newFish(x: number, y: number, grown = false): Fish {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(22, 42);
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        angle,
        wander: angle,
        speed,
        size: rand(w < 640 ? 9 : 11, w < 640 ? 13 : 17),
        grow: grown ? 1 : 0.05,
        alpha: grown ? 1 : 0,
        phase: rand(0, Math.PI * 2),
        dying: false,
        pal: PALETTES[Math.floor(Math.random() * PALETTES.length)],
      };
    }

    function addFish(x: number, y: number) {
      const alive = fish.filter((f) => !f.dying);
      if (alive.length >= maxFish()) alive[0].dying = true;
      fish.push(newFish(x, y));
    }

    function splash(x: number, y: number, big = false) {
      const max = big ? rand(70, 95) : rand(45, 70);
      ripples.push({ x, y, age: 0, delay: 0, max }, { x, y, age: 0, delay: 0.18, max: max * 0.75 });
      if (big) ripples.push({ x, y, age: 0, delay: 0.36, max: max * 0.5 });
    }

    function dripPoints() {
      const rect = canvas!.getBoundingClientRect();
      return Array.from(host.querySelectorAll<HTMLElement>("[data-drip]"))
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width >= 0 && r.top - rect.top > 0 && r.top - rect.top < h)
        .map((r) => ({ x: r.left - rect.left, y: r.top - rect.top }));
    }

    function spawnDrop(fromX: number, fromY: number, toY?: number) {
      const maxFall = Math.max(60, Math.min(340, h - fromY - 60));
      drops.push({ x: fromX, y: fromY, vy: 20, targetY: toY ?? fromY + rand(60, maxFall) });
    }

    function seed() {
      fish = [];
      ripples = [];
      drops = [];
      pending = [];
      const n = Math.min(maxFish() - 2, w < 640 ? 4 : 6);
      for (let i = 0; i < n; i++) fish.push(newFish(rand(w * 0.1, w * 0.9), rand(h * 0.2, h * 0.9), true));
      motes = Array.from({ length: w < 640 ? 18 : 34 }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(0.6, 1.8),
        vy: rand(4, 14),
        a: rand(0.08, 0.3),
      }));
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const first = w === 0;
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      if (first || reduced) seed();
      fish.forEach((f) => {
        f.x = Math.min(Math.max(f.x, 20), w - 20);
        f.y = Math.min(Math.max(f.y, 20), h - 20);
      });
      if (reduced) drawStill();
    }

    function step(dt: number) {
      now += dt;

      // drops from the logo's drips, and now and then from above
      if (now >= nextDrip) {
        const pts = dripPoints();
        if (pts.length) {
          const p = pts[dripSide++ % pts.length];
          spawnDrop(p.x, p.y);
        }
        nextDrip = now + (fish.length >= maxFish() ? rand(3.2, 4.5) : rand(1.6, 2.6));
      }
      if (now >= nextAmbient) {
        spawnDrop(rand(w * 0.05, w * 0.95), rand(-20, h * 0.25));
        nextAmbient = now + rand(4, 7);
      }

      for (const d of drops) {
        d.vy += 900 * dt;
        d.y += d.vy * dt;
        if (d.y >= d.targetY) {
          splash(d.x, d.targetY, true);
          pending.push({ x: d.x, y: d.targetY, at: now + 0.35 });
        }
      }
      drops = drops.filter((d) => d.y < d.targetY);

      for (const p of pending) if (now >= p.at) addFish(p.x, p.y);
      pending = pending.filter((p) => now < p.at);

      for (const r of ripples) r.age += dt;
      ripples = ripples.filter((r) => r.age - r.delay < 1.6);

      const margin = 70;
      for (const f of fish) {
        f.grow = Math.min(1, f.grow + dt * 0.9);
        f.alpha = f.dying ? f.alpha - dt * 0.8 : Math.min(1, f.alpha + dt * 1.5);

        f.wander += rand(-1, 1) * dt * 1.6;
        let dx = Math.cos(f.wander) * f.speed;
        let dy = Math.sin(f.wander) * f.speed;

        // keep inside the pond
        if (f.x < margin) dx += ((margin - f.x) / margin) * 60;
        if (f.x > w - margin) dx -= ((f.x - (w - margin)) / margin) * 60;
        if (f.y < margin) dy += ((margin - f.y) / margin) * 60;
        if (f.y > h - margin) dy -= ((f.y - (h - margin)) / margin) * 60;

        // swim away from the cursor or finger
        if (pointer.active) {
          const px = f.x - pointer.x;
          const py = f.y - pointer.y;
          const dist = Math.hypot(px, py);
          const R = 150;
          if (dist < R && dist > 0.1) {
            const k = (1 - dist / R) * 220;
            dx += (px / dist) * k;
            dy += (py / dist) * k;
            f.wander = Math.atan2(py, px);
          }
        }

        const ease = Math.min(1, dt * 2.2);
        f.vx += (dx - f.vx) * ease;
        f.vy += (dy - f.vy) * ease;
        f.x += f.vx * dt;
        f.y += f.vy * dt;

        const target = Math.atan2(f.vy, f.vx);
        let diff = target - f.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        f.angle += diff * Math.min(1, dt * 6);

        const v = Math.hypot(f.vx, f.vy);
        f.phase += dt * (5 + v * 0.06);
      }
      fish = fish.filter((f) => !(f.dying && f.alpha <= 0));

      for (const m of motes) {
        m.y -= m.vy * dt;
        if (m.y < -4) {
          m.y = h + 4;
          m.x = rand(0, w);
        }
      }
    }

    function drawFish(f: Fish) {
      const s = f.size * (0.35 + 0.65 * f.grow);
      ctx!.save();
      ctx!.translate(f.x, f.y);
      ctx!.rotate(f.angle);
      ctx!.globalAlpha = Math.max(0, f.alpha);

      // glow around the tail
      ctx!.globalCompositeOperation = "lighter";
      const gs = s * 5;
      ctx!.drawImage(f.pal.sprite!, -s * 0.9 - gs / 2, -gs / 2, gs, gs);
      ctx!.globalCompositeOperation = "source-over";

      ctx!.scale(s, s);

      // tail fan, wagging from the joint
      ctx!.save();
      ctx!.translate(-0.5, 0);
      ctx!.rotate(Math.sin(f.phase) * 0.35);
      const tg = ctx!.createLinearGradient(0, 0, -1.5, 0);
      tg.addColorStop(0, f.pal.tail[0]);
      tg.addColorStop(1, f.pal.tail[1]);
      ctx!.fillStyle = tg;
      ctx!.globalAlpha = Math.max(0, f.alpha) * 0.9;
      ctx!.beginPath();
      ctx!.moveTo(0, 0);
      ctx!.bezierCurveTo(-0.35, -0.2, -0.85, -0.8, -1.45, -0.72);
      ctx!.quadraticCurveTo(-1.2, 0, -1.45, 0.72);
      ctx!.bezierCurveTo(-0.85, 0.8, -0.35, 0.2, 0, 0);
      ctx!.fill();
      ctx!.restore();

      // body
      ctx!.fillStyle = f.pal.body;
      ctx!.beginPath();
      ctx!.ellipse(0.05, 0, 0.62, 0.19, 0, 0, Math.PI * 2);
      ctx!.fill();
      // dorsal stripe in the tail colour
      ctx!.strokeStyle = f.pal.tail[1];
      ctx!.lineWidth = 0.07;
      ctx!.beginPath();
      ctx!.moveTo(-0.45, 0);
      ctx!.lineTo(0.2, 0);
      ctx!.stroke();
      // eyes
      ctx!.fillStyle = "#0a0a0f";
      ctx!.beginPath();
      ctx!.arc(0.48, -0.09, 0.055, 0, Math.PI * 2);
      ctx!.arc(0.48, 0.09, 0.055, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.restore();
    }

    function draw() {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      ctx!.fillStyle = "#c9d8ff";
      for (const m of motes) {
        ctx!.globalAlpha = m.a;
        ctx!.beginPath();
        ctx!.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;

      for (const r of ripples) {
        const t = (r.age - r.delay) / 1.6;
        if (t <= 0) continue;
        const e = 1 - Math.pow(1 - t, 3);
        ctx!.strokeStyle = `rgba(122,167,240,${(1 - t) * 0.7})`;
        ctx!.lineWidth = 1.6 * (1 - t) + 0.4;
        ctx!.beginPath();
        ctx!.arc(r.x, r.y, 4 + e * r.max, 0, Math.PI * 2);
        ctx!.stroke();
      }

      for (const f of fish) drawFish(f);

      for (const d of drops) {
        const tail = Math.min(36, d.vy * 0.05);
        const grad = ctx!.createLinearGradient(d.x, d.y - tail, d.x, d.y);
        grad.addColorStop(0, "rgba(122,167,240,0)");
        grad.addColorStop(1, "rgba(160,195,255,0.9)");
        ctx!.strokeStyle = grad;
        ctx!.lineWidth = 2.4;
        ctx!.lineCap = "round";
        ctx!.beginPath();
        ctx!.moveTo(d.x, d.y - tail);
        ctx!.lineTo(d.x, d.y);
        ctx!.stroke();
        ctx!.globalCompositeOperation = "lighter";
        ctx!.drawImage(dropSprite, d.x - 14, d.y - 14, 28, 28);
        ctx!.globalCompositeOperation = "source-over";
        ctx!.fillStyle = "#cfe0ff";
        ctx!.beginPath();
        ctx!.arc(d.x, d.y, 2.6, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function drawStill() {
      ripples = [
        { x: w * 0.3, y: h * 0.7, age: 0.5, delay: 0, max: 90 },
        { x: w * 0.3, y: h * 0.7, age: 0.5, delay: 0.25, max: 60 },
        { x: w * 0.75, y: h * 0.45, age: 0.6, delay: 0, max: 70 },
      ];
      draw();
    }

    // animation loop
    let raf = 0;
    let last = 0;
    let visible = true;
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!ready || raf || reduced || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // Draw a still first frame now; start swimming once the page is idle, so
    // the animation never competes with the first paint.
    resize();
    let ready = false;
    let idleId = 0;
    const begin = () => {
      ready = true;
      start();
    };
    if (reduced) drawStill();
    else {
      draw();
      idleId = window.requestIdleCallback
        ? window.requestIdleCallback(begin, { timeout: 2500 })
        : window.setTimeout(begin, 1200);
    }

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    const onReduce = () => {
      reduced = reduceQuery.matches;
      if (reduced) {
        stop();
        seed();
        drawStill();
      } else begin();
    };
    reduceQuery.addEventListener("change", onReduce);

    const local = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      if (reduced) return;
      if ((e.target as HTMLElement).closest("a, button, h1, p")) return;
      const p = local(e);
      splash(p.x, p.y, true);
      pending.push({ x: p.x, y: p.y, at: now + 0.35 });
      if (e.pointerType !== "mouse") setTimeout(onLeave, 900);
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);

    return () => {
      stop();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduceQuery.removeEventListener("change", onReduce);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return <canvas ref={canvasRef} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}

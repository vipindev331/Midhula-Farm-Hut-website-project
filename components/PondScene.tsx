// A garden pond seen from above: a stone rim, water plants, lily pads with
// lotus flowers, bubbles, and many kinds of fish (koi, goldfish, guppies,
// molly, swordtail, platy, neon tetras) swimming in loops.
// Pure SVG + CSS animation (see .orbit, .sway, .bubble in globals.css).

const CX = 200;
const CY = 215;
const POND =
  "M200 28 C302 26 374 92 376 192 C378 300 330 398 212 404 C98 410 26 326 24 212 C22 108 96 30 200 28 Z";

// Fish are drawn seen from above, as in a real pond, facing right and centred
// on 0,0 (about 60 units long before scaling).

type Patch = { cx: number; cy: number; rx: number; ry: number; color: string };
type FishSpec = {
  body: [light: string, mid: string, edge: string];
  fin: string;
  tail: [inner: string, outer: string];
  patches?: Patch[];
  width?: number; // body plumpness
  tailLen?: number;
  fancy?: boolean; // wide double tail
  sword?: string;
};

const BODY = "M22 0 C22 -5 16 -8.5 8 -8.5 C-2 -8.5 -12 -4 -19 -1.6 L-19 1.6 C-12 4 -2 8.5 8 8.5 C16 8.5 22 5 22 0 Z";
const TAIL = "M0 0 C-6 -2 -14 -10 -21 -9 C-17 -4 -16 -1.5 -15 0 C-16 1.5 -17 4 -21 9 C-14 10 -6 2 0 0 Z";
const FANCY_TAIL = "M0 0 C-4 -6 -14 -17 -23 -14 C-17 -7 -15 -2.5 -14 0 C-15 2.5 -17 7 -23 14 C-14 17 -4 6 0 0 Z";
const FIN_UP = "M11 -6.5 C8 -14 1 -17.5 -1.5 -15 C0 -11.5 4 -8.5 8 -6 Z";
const FIN_DOWN = "M11 6.5 C8 14 1 17.5 -1.5 15 C0 11.5 4 8.5 8 6 Z";
const PELVIC_UP = "M-6 -3.5 C-8 -8 -12 -9.5 -13 -8 C-12 -6 -10 -4.5 -8 -3 Z";
const PELVIC_DOWN = "M-6 3.5 C-8 8 -12 9.5 -13 8 C-12 6 -10 4.5 -8 3 Z";

const red = "#e2381c";
const SPECS: Record<string, FishSpec> = {
  kohaku: {
    body: ["#ffffff", "#f4f0ea", "#c9c1b5"],
    fin: "#f6f2ec",
    tail: ["#ffffff", "#e6ded3"],
    patches: [
      { cx: 14, cy: 0, rx: 7, ry: 6.5, color: red },
      { cx: -1, cy: -2.5, rx: 6.5, ry: 7, color: red },
      { cx: -12, cy: 2, rx: 4, ry: 4, color: red },
    ],
  },
  sanke: {
    body: ["#ffffff", "#f4f0ea", "#c9c1b5"],
    fin: "#f6f2ec",
    tail: ["#ffffff", "#e6ded3"],
    patches: [
      { cx: 11, cy: 2.5, rx: 8, ry: 6, color: red },
      { cx: -7, cy: -3, rx: 5, ry: 6, color: red },
      { cx: 2, cy: 5.5, rx: 2.3, ry: 1.8, color: "#141418" },
      { cx: -3, cy: -5.5, rx: 2, ry: 1.6, color: "#141418" },
      { cx: -13, cy: 1, rx: 1.8, ry: 1.5, color: "#141418" },
    ],
  },
  ogon: { body: ["#fff3c4", "#f2c443", "#a97a0a"], fin: "#ffd76a", tail: ["#ffe08a", "#d9a520"] },
  showa: {
    body: ["#4a4a55", "#1c1c22", "#0b0b0e"],
    fin: "#3a3a44",
    tail: ["#3a3a44", "#16161b"],
    patches: [
      { cx: 13, cy: -1, rx: 6, ry: 7, color: red },
      { cx: -6, cy: 3, rx: 5.5, ry: 4.5, color: red },
      { cx: 3, cy: -4.5, rx: 4, ry: 3, color: "#f4f0ea" },
    ],
  },
  comet: { body: ["#ffc07a", "#ff7a1a", "#c24e06"], fin: "#ff9a3c", tail: ["#ffa24a", "#ff6a1a"], tailLen: 1.6 },
  ryukin: {
    body: ["#fff6ee", "#ffe2cc", "#e3ac8e"],
    fin: "#ffd2b0",
    tail: ["#ffcfa8", "#ff7f2e"],
    width: 1.35,
    fancy: true,
    patches: [
      { cx: 15, cy: 0, rx: 9, ry: 10, color: "#ff7a26" },
      { cx: -10, cy: 0, rx: 6, ry: 8, color: "#ff7a26" },
    ],
  },
  guppyPink: { body: ["#eef2f7", "#bfc9d6", "#8592a6"], fin: "#d9dfe8", tail: ["#ff5aa8", "#2f6fd6"], width: 0.8, tailLen: 1.6, fancy: true },
  guppyGold: { body: ["#eef2f7", "#bfc9d6", "#8592a6"], fin: "#d9dfe8", tail: ["#ffd23f", "#ff4b3a"], width: 0.8, tailLen: 1.6, fancy: true },
  molly: { body: ["#55555f", "#1a1a20", "#08080a"], fin: "#2e2e36", tail: ["#2e2e36", "#111115"] },
  swordtail: { body: ["#ff9a7a", "#ff4b2b", "#b0230c"], fin: "#ff7a55", tail: ["#ff6a3d", "#e83a1a"], sword: "#ffb02e" },
  platy: { body: ["#ffe58a", "#ffb52e", "#d9581a"], fin: "#ffc75a", tail: ["#ff6a3d", "#26262e"], width: 1.1 },
  tetra: {
    body: ["#eef6ff", "#a8bdd1", "#5f7a93"],
    fin: "#c9d6e3",
    tail: ["#d4dee8", "#9fb3c7"],
    width: 0.7,
    patches: [
      { cx: 5, cy: 0, rx: 15, ry: 1.8, color: "#38e1ff" },
      { cx: -11, cy: 0, rx: 7, ry: 3.4, color: "#ff3b4e" },
    ],
  },
};

/** One fish. With `ink`, everything is drawn in that colour (for the shadow). */
function Fish({ spec, id, ink }: { spec: FishSpec; id: string; ink?: string }) {
  const w = spec.width ?? 1;
  const fill = (c: string) => ink ?? c;
  return (
    <g>
      {/* fins paddle, tail sways */}
      {/* the CSS animation replaces a transform attribute, so the scale sits on the group */}
      <g opacity={ink ? 1 : 0.6} fill={fill(spec.fin)} transform={`scale(1 ${w})`}>
        <path className="fin-up" d={PELVIC_UP} />
        <path className="fin-down" d={PELVIC_DOWN} />
        <path className="fin-up" d={FIN_UP} />
        <path className="fin-down" d={FIN_DOWN} />
      </g>
      <g transform={`translate(-18 0) scale(${spec.tailLen ?? 1} ${(spec.fancy ? 1.1 : 1) * Math.max(w, 0.9)})`}>
        <g className="fish-tail">
          <path d={spec.fancy ? FANCY_TAIL : TAIL} fill={ink ?? `url(#${id}-tail)`} opacity={ink ? 1 : 0.92} />
          {ink ? null : (
            <path d="M0 0 L-19 -7 M0 0 L-17 -3 M0 0 L-17 3 M0 0 L-19 7" stroke="#fff" strokeOpacity="0.18" strokeWidth="0.5" />
          )}
        </g>
      </g>
      {spec.sword ? (
        <path className="fish-tail" d="M-20 1.5 C-32 3 -42 5 -52 8" stroke={fill(spec.sword)} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      ) : null}
      <path d={BODY} transform={`scale(1 ${w})`} fill={ink ?? `url(#${id}-body)`} />
      {ink ? null : (
        <>
          {spec.patches?.length ? (
            <g clipPath={`url(#${id}-clip)`}>
              {spec.patches.map((p, i) => (
                <ellipse key={i} cx={p.cx} cy={p.cy * w} rx={p.rx} ry={p.ry * w} fill={p.color} />
              ))}
            </g>
          ) : null}
          {/* spine, shine and eyes */}
          <path d="M14 0 L-14 0" stroke={spec.fin} strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="7" cy={-3 * w} rx="9" ry={1.6 * w} fill="#fff" opacity="0.32" />
          {[-1, 1].map((side) => (
            <g key={side}>
              <circle cx="17.5" cy={side * 4.4 * w} r="1.35" fill="#0a0a0f" />
              <circle cx="17.9" cy={side * 4.4 * w - 0.4} r="0.45" fill="#fff" />
            </g>
          ))}
        </>
      )}
    </g>
  );
}

/** Gradients and clip shape for one fish; drawn once in <defs>. */
function FishDefs({ spec, id }: { spec: FishSpec; id: string }) {
  const [light, mid, edge] = spec.body;
  return (
    <>
      <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={edge} />
        <stop offset="0.3" stopColor={mid} />
        <stop offset="0.5" stopColor={light} />
        <stop offset="0.7" stopColor={mid} />
        <stop offset="1" stopColor={edge} />
      </linearGradient>
      <linearGradient id={`${id}-tail`} x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor={spec.tail[0]} />
        <stop offset="1" stopColor={spec.tail[1]} stopOpacity="0.75" />
      </linearGradient>
      <clipPath id={`${id}-clip`}>
        <path d={BODY} transform={`scale(1 ${spec.width ?? 1})`} />
      </clipPath>
    </>
  );
}

type Swimmer = { r: number; at: number; dur: number; rev?: boolean; kind: keyof typeof SPECS; size: number; school?: boolean };

const SWIMMERS: Swimmer[] = [
  { r: 142, at: 10, dur: 64, kind: "kohaku", size: 1.3 },
  { r: 142, at: 190, dur: 64, kind: "ogon", size: 1.1 },
  { r: 112, at: 100, dur: 48, rev: true, kind: "sanke", size: 1.15 },
  { r: 112, at: 280, dur: 48, rev: true, kind: "showa", size: 1.05 },
  { r: 82, at: 40, dur: 36, kind: "comet", size: 0.9 },
  { r: 82, at: 220, dur: 36, kind: "ryukin", size: 0.85 },
  { r: 56, at: 130, dur: 26, rev: true, kind: "guppyPink", size: 0.55 },
  { r: 56, at: 310, dur: 26, rev: true, kind: "guppyGold", size: 0.55 },
  { r: 160, at: 300, dur: 44, rev: true, kind: "molly", size: 0.6 },
  { r: 160, at: 120, dur: 44, rev: true, kind: "swordtail", size: 0.62 },
  { r: 28, at: 0, dur: 20, kind: "platy", size: 0.5 },
  { r: 128, at: 240, dur: 32, kind: "tetra", size: 0.34, school: true },
];

const SCHOOL = [
  [0, 0],
  [-30, -16],
  [-30, 16],
  [-58, -4],
  [-56, 22],
];

// Server and browser can differ in the last digits of sin/cos; rounding keeps the HTML identical.
const round = (n: number) => Math.round(n * 100) / 100;

function LilyPad({ x, y, r, turn = 0, lotus = false, delay = "0s" }: { x: number; y: number; r: number; turn?: number; lotus?: boolean; delay?: string }) {
  const notch = (a: number) => [round(x + r * Math.cos(a)), round(y + r * Math.sin(a))];
  const [ax, ay] = notch(((turn - 18) * Math.PI) / 180);
  const [bx, by] = notch(((turn + 18) * Math.PI) / 180);
  return (
    <g className="pad-bob" style={{ animationDelay: delay }}>
      <ellipse cx={x + 4} cy={y + 6} rx={r} ry={r * 0.92} fill="#000" opacity="0.25" />
      <path d={`M${x} ${y} L${ax} ${ay} A${r} ${r} 0 1 0 ${bx} ${by} Z`} fill="url(#pad)" stroke="#9be8a2" strokeOpacity="0.35" />
      <g stroke="#bff3c4" strokeOpacity="0.25" strokeWidth="0.8">
        {[60, 120, 180, 240, 300].map((a) => {
          const t = ((turn + a) * Math.PI) / 180;
          return <line key={a} x1={x} y1={y} x2={round(x + r * 0.85 * Math.cos(t))} y2={round(y + r * 0.85 * Math.sin(t))} />;
        })}
      </g>
      {lotus ? (
        <g transform={`translate(${x - r * 0.15} ${y - r * 0.1})`}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse key={a} cx="0" cy="-9" rx="4.5" ry="10" fill="url(#petal)" transform={`rotate(${a})`} />
          ))}
          {[22, 112, 202, 292].map((a) => (
            <ellipse key={a} cx="0" cy="-6" rx="3.5" ry="7" fill="#ffd6ec" transform={`rotate(${a})`} />
          ))}
          <circle r="3.6" fill="#ffd23f" />
        </g>
      ) : null}
    </g>
  );
}

function Weed({ x, y, h, lean, delay, color = "#3f9e55" }: { x: number; y: number; h: number; lean: number; delay: string; color?: string }) {
  return (
    <path
      className="sway"
      style={{ animationDelay: delay }}
      d={`M${x} ${y} C${x + lean} ${y - h * 0.35} ${x - lean} ${y - h * 0.7} ${x + lean * 0.6} ${y - h}`}
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
      fill="none"
      opacity="0.75"
    />
  );
}

function GrassTuft({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#4fae5e" strokeWidth="2" strokeLinecap="round" fill="none">
      <path d="M0 0 Q-4 -10 -9 -14" />
      <path d="M0 0 Q0 -12 2 -18" />
      <path d="M0 0 Q5 -9 10 -12" />
      <path d="M0 0 Q-1 -8 -4 -16" stroke="#3d8f4b" />
    </g>
  );
}

export function PondScene() {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="grass" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0" stopColor="#17301f" />
          <stop offset="1" stopColor="#0c1510" />
        </radialGradient>
        <radialGradient id="water" cx="0.45" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#0b3d78" />
          <stop offset="0.55" stopColor="#0d5a7e" />
          <stop offset="0.9" stopColor="#13867f" />
          <stop offset="1" stopColor="#1f9a84" />
        </radialGradient>
        <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b9b9c4" />
          <stop offset="0.5" stopColor="#6e6e7c" />
          <stop offset="1" stopColor="#a4a4b0" />
        </linearGradient>
        <radialGradient id="pad" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#5cc46b" />
          <stop offset="1" stopColor="#24753a" />
        </radialGradient>
        <linearGradient id="petal" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffe3f1" />
          <stop offset="1" stopColor="#e0479a" />
        </linearGradient>
        <radialGradient id="sheen" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <pattern id="caustics" width="80" height="80" patternUnits="userSpaceOnUse">
          <path
            d="M0 20 Q20 8 40 20 T80 20 M0 60 Q20 48 40 60 T80 60 M20 0 Q8 20 20 40 T20 80 M60 0 Q48 20 60 40 T60 80"
            stroke="#bff6ff"
            strokeWidth="1.4"
            fill="none"
          />
        </pattern>
        {Object.entries(SPECS).map(([kind, spec]) => (
          <FishDefs key={kind} spec={spec} id={`f-${kind}`} />
        ))}
        <clipPath id="pond-clip">
          <path d={POND} />
        </clipPath>
      </defs>

      {/* garden around the pond */}
      <rect width="400" height="500" fill="url(#grass)" />
      {[
        [38, 470, 1.1],
        [92, 448, 0.8],
        [330, 460, 1],
        [372, 420, 0.8],
        [16, 120, 0.9],
        [380, 70, 0.9],
        [60, 18, 0.7],
        [300, 14, 0.7],
      ].map(([x, y, s], i) => (
        <GrassTuft key={i} x={x} y={y} s={s} />
      ))}
      <g fill="#ffd23f">
        <circle cx="26" cy="440" r="2.5" />
        <circle cx="365" cy="445" r="2.5" />
        <circle cx="388" cy="110" r="2" />
      </g>
      <g fill="#ff9ac9">
        <circle cx="352" cy="470" r="2.5" />
        <circle cx="14" cy="80" r="2" />
      </g>

      {/* water */}
      <path d={POND} fill="url(#water)" />
      <g clipPath="url(#pond-clip)">
        {/* pebbles on the floor near the edge */}
        <g fill="#c9b48a" opacity="0.22">
          {[
            [60, 300, 9],
            [78, 318, 6],
            [330, 290, 8],
            [312, 330, 5],
            [190, 384, 7],
            [214, 390, 5],
            [120, 70, 6],
            [290, 64, 7],
          ].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} />
          ))}
        </g>

        {/* water plants swaying on the bottom */}
        <Weed x={54} y={360} h={70} lean={10} delay="0s" />
        <Weed x={66} y={366} h={92} lean={-12} delay="-1.2s" color="#4fb866" />
        <Weed x={80} y={372} h={60} lean={8} delay="-2.4s" />
        <Weed x={322} y={350} h={80} lean={-10} delay="-0.6s" color="#4fb866" />
        <Weed x={336} y={344} h={58} lean={12} delay="-1.8s" />
        <Weed x={196} y={404} h={50} lean={8} delay="-3s" />

        {/* light ripples */}
        <g fill="none" stroke="#9fd8ff" strokeOpacity="0.35">
          <circle className="pond-ring" cx="170" cy="190" r="40" />
          <circle className="pond-ring" style={{ animationDelay: "-2s" }} cx="170" cy="190" r="40" />
          <circle className="pond-ring" style={{ animationDelay: "-1s" }} cx="270" cy="300" r="28" />
        </g>

        {/* fish, each on its own loop around the pond */}
        {SWIMMERS.map((s, i) => {
          const spots = s.school ? SCHOOL : [[0, 0]];
          return (
            <g key={i} transform={`rotate(${s.at} ${CX} ${CY})`}>
              <g className={s.rev ? "orbit orbit-rev" : "orbit"} style={{ animationDuration: `${s.dur}s` }}>
                <g transform={`translate(${CX + s.r} ${CY}) rotate(${s.rev ? -90 : 90}) scale(${s.size})`}>
                  {spots.map(([x, y], k) => (
                    <g key={k} transform={`translate(${x} ${y})`}>
                      <g transform="translate(5 8)" opacity="0.3">
                        <Fish spec={SPECS[s.kind]} id={`f-${s.kind}`} ink="#020c1c" />
                      </g>
                      <g className="fish-swim" style={{ animationDelay: `${-(i + k) * 0.7}s` }}>
                        <Fish spec={SPECS[s.kind]} id={`f-${s.kind}`} />
                      </g>
                    </g>
                  ))}
                </g>
              </g>
            </g>
          );
        })}

        {/* sunlight on the surface */}
        <g className="drift" opacity="0.09">
          <rect x="-40" y="-40" width="480" height="560" fill="url(#caustics)" />
        </g>
        <ellipse cx="130" cy="110" rx="110" ry="70" fill="url(#sheen)" />

        {/* bubbles */}
        <g fill="none" stroke="#d6f5ff" strokeOpacity="0.7">
          {[
            [150, 250, 3, "0s"],
            [156, 262, 2, "-1.4s"],
            [260, 160, 2.5, "-2.6s"],
            [230, 340, 3, "-3.8s"],
            [110, 180, 2, "-4.6s"],
            [300, 230, 2, "-0.8s"],
          ].map(([x, y, r, d], i) => (
            <circle key={i} className="bubble" style={{ animationDelay: d as string }} cx={x} cy={y} r={r} />
          ))}
        </g>

        {/* lily pads float above the fish */}
        <LilyPad x={300} y={100} r={34} turn={130} lotus />
        <LilyPad x={268} y={74} r={18} turn={60} delay="-2s" />
        <LilyPad x={92} y={330} r={28} turn={-40} lotus delay="-3s" />
        <LilyPad x={124} y={356} r={16} turn={200} delay="-1s" />
        <LilyPad x={330} y={318} r={20} turn={250} delay="-4s" />
      </g>

      {/* stone rim */}
      <path d={POND} fill="none" stroke="#1b1b22" strokeWidth="22" />
      <path d={POND} fill="none" stroke="url(#stone)" strokeWidth="16" strokeDasharray="0.1 21" strokeLinecap="round" />
      <path d={POND} fill="none" stroke="url(#stone)" strokeWidth="13" strokeDasharray="0.1 21" strokeDashoffset="10.5" strokeLinecap="round" opacity="0.85" />
      <path d={POND} fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="3" transform="translate(0 2)" />
      <g fill="#4f9e5c" opacity="0.7">
        <ellipse cx="40" cy="150" rx="7" ry="4" />
        <ellipse cx="362" cy="250" rx="6" ry="3.5" />
        <ellipse cx="150" cy="402" rx="8" ry="4" />
      </g>
    </svg>
  );
}

import { useMemo } from "react";
import type { Texture } from "@/lib/tools/data/stampedColor";
import type { PatternId } from "@/lib/tools/data/stampedPattern";
import { hexToRgb, mixHex } from "@/lib/tools/stampedColor";

const W = 480;
const H = 300;

/** Deterministic PRNG so server and client render the same geometry. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const rect = (x: number, y: number, w: number, h: number) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}Z`;
const inView = (x: number, y: number, w: number, h: number) => x < W && y < H && x + w > 0 && y + h > 0;

interface Geometry {
  stones: string[];
  joint: number;
  grain?: string[];
}

function runningBond(): Geometry {
  const bw = 72, bh = 34, stones: string[] = [];
  for (let row = 0; row * bh < H; row++) for (let x = row % 2 ? -bw / 2 : 0; x < W; x += bw) stones.push(rect(x, row * bh, bw, bh));
  return { stones, joint: 4 };
}

function herringbone(): Geometry {
  const u = 24, stones: string[] = [];
  for (let c = -14; c <= 14; c++)
    for (let k = -4; k <= 30; k++) {
      const ox = c * 2 * u + k * u;
      const oy = -c * 2 * u + k * u;
      if (inView(ox, oy, 2 * u, u)) stones.push(rect(ox, oy, 2 * u, u));
      if (inView(ox, oy + u, u, 2 * u)) stones.push(rect(ox, oy + u, u, 2 * u));
    }
  return { stones, joint: 3.5 };
}

function cobblestone(): Geometry {
  const rand = rng(11), h = 40, stones: string[] = [];
  for (let y = 0; y < H; y += h) {
    let x = -rand() * 30;
    while (x < W) {
      const w = 36 + rand() * 18;
      const rx = 8 + rand() * 4;
      const ins = 0.5;
      stones.push(`M${r1(x + rx)} ${y + ins}h${r1(w - 2 * rx)}a${r1(rx)} ${r1(rx)} 0 0 1 ${r1(rx)} ${r1(rx)}v${r1(h - 2 * rx - 2 * ins)}a${r1(rx)} ${r1(rx)} 0 0 1 ${r1(-rx)} ${r1(rx)}h${r1(-(w - 2 * rx))}a${r1(rx)} ${r1(rx)} 0 0 1 ${r1(-rx)} ${r1(-rx)}v${r1(-(h - 2 * rx - 2 * ins))}a${r1(rx)} ${r1(rx)} 0 0 1 ${r1(rx)} ${r1(-rx)}Z`);
      x += w;
    }
  }
  return { stones, joint: 5 };
}

/** Ashlar module, 6 × 4 units: four stone sizes in a repeating layout. */
const ASHLAR: [number, number, number, number][] = [
  [0, 0, 2, 2], [2, 0, 2, 1], [4, 0, 2, 2], [2, 1, 1, 1], [3, 1, 1, 1],
  [0, 2, 1, 2], [1, 2, 2, 2], [3, 2, 1, 1], [3, 3, 1, 1], [4, 2, 2, 1], [4, 3, 1, 1], [5, 3, 1, 1],
];

function ashlar(): Geometry {
  const u = 38, stones: string[] = [];
  for (let my = 0; my * 4 * u < H; my++)
    for (let mx = -1; mx * 6 * u < W; mx++) {
      const ox = mx * 6 * u + (my % 2 ? 3 * u : 0);
      for (const [x, y, w, h] of ASHLAR) {
        const sx = ox + x * u, sy = my * 4 * u + y * u;
        if (inView(sx, sy, w * u, h * u)) stones.push(rect(sx, sy, w * u, h * u));
      }
    }
  return { stones, joint: 4.5 };
}

function fan(): Geometry {
  const R = 72, stones: string[] = [];
  const rings = [0.3, 0.55, 0.78, 1];
  const segs = [1, 4, 6, 8];
  const p = (cx: number, cy: number, r: number, a: number) => `${r1(cx + r * Math.cos(a))} ${r1(cy + r * Math.sin(a))}`;
  for (let row = 0; (row - 1) * (R / 2) < H + R; row++) {
    const cy = row * (R / 2);
    for (let cx = row % 2 ? -R : 0; cx < W + R; cx += 2 * R) {
      for (let i = 0; i < rings.length; i++) {
        const r0 = i === 0 ? 0 : rings[i - 1] * R;
        const rOut = rings[i] * R;
        for (let s = 0; s < segs[i]; s++) {
          const a0 = Math.PI + (Math.PI * s) / segs[i];
          const a1 = Math.PI + (Math.PI * (s + 1)) / segs[i];
          stones.push(
            r0 === 0
              ? `M${cx} ${cy}L${p(cx, cy, rOut, a0)}A${rOut} ${rOut} 0 0 1 ${p(cx, cy, rOut, a1)}Z`
              : `M${p(cx, cy, rOut, a0)}A${rOut} ${rOut} 0 0 1 ${p(cx, cy, rOut, a1)}L${p(cx, cy, r0, a1)}A${r0} ${r0} 0 0 0 ${p(cx, cy, r0, a0)}Z`,
          );
        }
      }
    }
  }
  return { stones, joint: 3 };
}

function woodPlank(): Geometry {
  const rand = rng(5), h = 42, stones: string[] = [], grain: string[] = [];
  for (let y = 0; y < H; y += h) {
    let x = -rand() * 200;
    while (x < W) {
      const w = 170 + rand() * 170;
      stones.push(rect(x, y, w, h));
      for (let g = 0; g < 3; g++) {
        const gy = y + 9 + g * 11 + rand() * 4;
        const amp = 2 + rand() * 3;
        grain.push(`M${r1(x + 6)} ${r1(gy)}Q${r1(x + w * 0.3)} ${r1(gy - amp)} ${r1(x + w * 0.55)} ${r1(gy)}T${r1(x + w - 6)} ${r1(gy + amp / 2)}`);
      }
      x += w;
    }
  }
  return { stones, joint: 3, grain };
}

function randomStone(): Geometry {
  const rand = rng(23), cols = 7, rows = 5, cw = W / (cols - 1), ch = H / (rows - 1), stones: string[] = [];
  const pts: [number, number][][] = [];
  for (let j = 0; j <= rows; j++) {
    pts.push([]);
    for (let i = 0; i <= cols; i++) {
      const edgeX = i === 0 || i === cols, edgeY = j === 0 || j === rows;
      pts[j].push([(i - 0.5) * cw + (edgeX ? 0 : (rand() - 0.5) * cw * 0.7), (j - 0.5) * ch + (edgeY ? 0 : (rand() - 0.5) * ch * 0.7)]);
    }
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const q = [pts[j][i], pts[j][i + 1], pts[j + 1][i + 1], pts[j + 1][i]];
      // Split some cells diagonally so the stones vary in shape and size.
      if (rand() < 0.15) {
        stones.push(`M${q[0].map(r1).join(" ")}L${q[1].map(r1).join(" ")}L${q[2].map(r1).join(" ")}Z`);
        stones.push(`M${q[0].map(r1).join(" ")}L${q[2].map(r1).join(" ")}L${q[3].map(r1).join(" ")}Z`);
      } else stones.push(`M${q.map((p) => p.map(r1).join(" ")).join("L")}Z`);
    }
  return { stones, joint: 7 };
}

function basketWeave(): Geometry {
  const u = 22, stones: string[] = [];
  for (let j = 0; j * 2 * u < H; j++)
    for (let i = 0; i * 2 * u < W; i++) {
      const x = i * 2 * u, y = j * 2 * u;
      if ((i + j) % 2) {
        stones.push(rect(x, y, 2 * u, u), rect(x, y + u, 2 * u, u));
      } else {
        stones.push(rect(x, y, u, 2 * u), rect(x + u, y, u, 2 * u));
      }
    }
  return { stones, joint: 3.5 };
}

function largeTile(): Geometry {
  const t = 76, stones: string[] = [];
  for (let y = -t / 3; y < H; y += t) for (let x = -t / 4; x < W; x += t) stones.push(rect(x, y, t, t));
  return { stones, joint: 4.5 };
}

const GEOMETRY: Record<PatternId, () => Geometry> = {
  "ashlar-slate": ashlar,
  cobblestone,
  "european-fan": fan,
  "herringbone-brick": herringbone,
  "running-bond-brick": runningBond,
  "wood-plank": woodPlank,
  "random-stone": randomStone,
  texture: () => ({ stones: [], joint: 0 }),
  "basket-weave": basketWeave,
  "large-tile": largeTile,
};

const MOTTLE: Record<Texture, { freq: number; opacity: number }> = {
  coarse: { freq: 0.03, opacity: 0.8 },
  medium: { freq: 0.045, opacity: 0.6 },
  smooth: { freq: 0.07, opacity: 0.4 },
};

interface Props {
  id: string;
  base: string;
  release: string;
  pattern: PatternId;
  texture: Texture;
  label: string;
  className?: string;
}

/** Stylized preview of a stamped slab: base color, release in the joints and as mottling in the texture. */
export function StampedSwatch({ id, base, release, pattern, texture, label, className }: Props) {
  const geo = useMemo(() => GEOMETRY[pattern](), [pattern]);
  const [r, g, b] = hexToRgb(release).map((v) => (v / 255).toFixed(3));
  const joint = mixHex(release, "#000000", 0.18);
  const m = MOTTLE[texture];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className={className} preserveAspectRatio="xMidYMid slice">
      <defs>
        <filter id={`${id}-mottle`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency={m.freq} numOctaves={3} seed={7} />
          <feColorMatrix type="matrix" values={`0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 2.6 0 0 0 -1.15`} />
        </filter>
        <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.4 0.75" />
        </filter>
      </defs>
      <rect width={W} height={H} fill={geo.stones.length ? joint : base} />
      {geo.stones.map((d, i) => (
        <path key={i} d={d} fill={base} stroke={joint} strokeWidth={geo.joint} strokeLinejoin="round" />
      ))}
      {geo.grain?.map((d, i) => <path key={`g${i}`} d={d} fill="none" stroke={release} strokeWidth={1.4} opacity={0.55} />)}
      <rect width={W} height={H} filter={`url(#${id}-mottle)`} opacity={m.opacity} />
      <rect width={W} height={H} filter={`url(#${id}-grain)`} opacity={0.35} />
    </svg>
  );
}

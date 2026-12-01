// まばらな空の決まり (純粋な関数だけ)。
// 星は格子に見えないようにばらばらに置き、自分の星は真ん中でまわりを少しあける。
// 空の端は反対側につながる。明るさは距離の 3 段、大きさは来た時間。

export interface Pt {
  x: number;
  y: number;
}

export const WORLD = { w: 1200, h: 1200 } as const;

const CENTER: Pt = { x: WORLD.w / 2, y: WORLD.h / 2 };
const SELF_GAP = 140;
const STAR_GAP = 70;
const TRIES = 400;

/** 端がつながる空での差。答えは -size/2 以上 size/2 未満。 */
export function wrapDelta(d: number, size: number): number {
  return ((((d + size / 2) % size) + size) % size) - size / 2;
}

/** 散らす範囲の半分の幅。n はほかの星の数。人が少ないほど自分の星の近くに。 */
export function spread(n: number): number {
  return Math.min(600, Math.max(260, Math.round(75 * Math.sqrt(n))));
}

/** 端がつながる空での位置を 0 以上 size 未満に。 */
function mod(v: number, size: number): number {
  return ((v % size) + size) % size;
}

/** FNV-1a */
function hash(s: string): number {
  let h = 2166136261;
  for (const ch of s) {
    h ^= ch.codePointAt(0) as number;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/** mulberry32 */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dist(a: Pt, b: Pt): number {
  return Math.hypot(wrapDelta(a.x - b.x, WORLD.w), wrapDelta(a.y - b.y, WORLD.h));
}

/** 星の置き場所。同じ並びなら毎回同じ。 */
export function place(ids: string[], selfId: string): Record<string, Pt> {
  const out: Record<string, Pt> = {};
  const placed: Pt[] = [];
  if (ids.includes(selfId)) out[selfId] = { ...CENTER };
  const others = ids.filter((id) => id !== selfId).sort();
  const R = spread(others.length);
  for (const id of others) {
    const r = rng(hash(id));
    let best: Pt | null = null;
    let bestGap = -1;
    let chosen: Pt | null = null;
    for (let i = 0; i < TRIES; i++) {
      const c = {
        x: mod(CENTER.x + (r() * 2 - 1) * R, WORLD.w),
        y: mod(CENTER.y + (r() * 2 - 1) * R, WORLD.h),
      };
      const gap = placed.reduce((m, q) => Math.min(m, dist(c, q)), Infinity);
      if (dist(c, CENTER) >= SELF_GAP && gap >= STAR_GAP) {
        chosen = c;
        break;
      }
      if (gap > bestGap) {
        bestGap = gap;
        best = c;
      }
    }
    const p = (chosen ?? best) as Pt;
    out[id] = p;
    placed.push(p);
  }
  return out;
}

/** (x, y) にいちばん近い星 (端をまたいで測る)。星がなければ null。 */
export function nearest(points: Record<string, Pt>, x: number, y: number): string | null {
  let best: string | null = null;
  let bestD = Infinity;
  for (const [id, p] of Object.entries(points)) {
    const d = dist(p, { x, y });
    if (d < bestD) {
      bestD = d;
      best = id;
    }
  }
  return best;
}

/** 大きさ: 来たばかり 1、3 時間で 0.4。 */
export function starSize(arrivedAt: number, now: number): number {
  const t = Math.min(Math.max((now - arrivedAt) / (3 * 3_600_000), 0), 1);
  return 1 - 0.6 * t;
}

const BRIGHTNESS = { 1: 1, 2: 0.7, 3: 0.45 } as const;

/** 明るさ: 同じ地方 1、となり 0.7、遠い 0.45。 */
export function brightness(t: 1 | 2 | 3): number {
  return BRIGHTNESS[t];
}

/** 見える星を max 個に間引く: 自分 → 一言のある星 → 来たのが新しい順。 */
export function thin<T extends { id: string; word: string | null; arrivedAt: number }>(
  stars: T[],
  max: number,
  selfId: string,
): T[] {
  const rank = (s: T) => (s.id === selfId ? 0 : s.word !== null ? 1 : 2);
  return [...stars].sort((a, b) => rank(a) - rank(b) || b.arrivedAt - a.arrivedAt).slice(0, max);
}

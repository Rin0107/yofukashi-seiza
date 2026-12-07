// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// まばらな空の決まり (src/sky.ts、純粋な関数)。持ち主の指定 (idea.md ## デザイン):
// 星は地図の位置でなく、近すぎない範囲でばらばらに (格子に見えない)。自分の星は真ん中で、まわりを少しあける。
// 空の端は反対側につながる。明るさは距離の 3 段、大きさは来た時間 (来たばかりほど大きい)。人が多い夜は見える星を間引く。
import { expect, test } from "vitest";
import { brightness, nearest, place, starSize, thin, WORLD, wrapDelta } from "../../../src/sky";

type Pt = { x: number; y: number };
const ids = (n: number) => Array.from({ length: n }, (_, i) => `star-${i}-${(i * 7919) % 1000}`);
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(wrapDelta(a.x - b.x, WORLD.w), wrapDelta(a.y - b.y, WORLD.h));

test("AC-1: 空の大きさは 1200 × 1200。wrapDelta は差を -半分〜半分 にする (端がつながる)", () => {
  expect(WORLD).toEqual({ w: 1200, h: 1200 });
  expect(wrapDelta(0, 1200)).toBe(0);
  expect(wrapDelta(700, 1200)).toBe(-500);
  expect(wrapDelta(-700, 1200)).toBe(500);
  expect(wrapDelta(1250, 1200)).toBe(50);
  expect(wrapDelta(599, 1200)).toBe(599);
  expect(wrapDelta(-600, 1200)).toBe(-600);
});

test("AC-2: 自分の星は真ん中 (600, 600)。ほかの星は自分から 140 以上、互いに 70 以上はなれる (端をまたいでも)", () => {
  const all = ids(150);
  const p = place(all, "star-0-0");
  expect(p["star-0-0"]).toEqual({ x: 600, y: 600 });
  const others = all.slice(1);
  for (const id of others) {
    const q = p[id] as { x: number; y: number };
    expect(q.x, id).toBeGreaterThanOrEqual(0);
    expect(q.x, id).toBeLessThan(1200);
    expect(q.y, id).toBeGreaterThanOrEqual(0);
    expect(q.y, id).toBeLessThan(1200);
    expect(dist(q, { x: 600, y: 600 }), id).toBeGreaterThanOrEqual(140);
  }
  for (let i = 0; i < others.length; i++)
    for (let j = i + 1; j < others.length; j++)
      expect(
        dist(p[others[i] as string] as Pt, p[others[j] as string] as Pt),
        `${others[i]}-${others[j]}`,
      ).toBeGreaterThanOrEqual(70);
});

test("AC-3: 同じ星の並びなら毎回同じ場所 (開き直しても星が飛ばない)。自分がいなくても置ける", () => {
  const all = ids(40);
  expect(place(all, "star-3-737")).toEqual(place(all, "star-3-737"));
  expect(Object.keys(place(all, "none"))).toHaveLength(40);
});

test("AC-4: 格子に見えない: x も y もほぼ全部ちがい、四つの区画のどれにも星がある", () => {
  const p = Object.values(place(ids(60), "star-0-0"));
  expect(new Set(p.map((q) => Math.round(q.x))).size).toBeGreaterThanOrEqual(57);
  expect(new Set(p.map((q) => Math.round(q.y))).size).toBeGreaterThanOrEqual(57);
  expect(p.filter((q) => Math.round(q.x) % 10 === 0).length).toBeLessThan(20);
  for (const [sx, sy] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ])
    expect(
      p.some((q) => Math.floor(q.x / 600) === sx && Math.floor(q.y / 600) === sy),
      `${sx},${sy}`,
    ).toBe(true);
});

test("AC-5: nearest は見ている真ん中にいちばん近い星 (端をまたいで測る)。星がなければ null", () => {
  const p = { a: { x: 100, y: 100 }, b: { x: 1150, y: 1150 }, c: { x: 600, y: 600 } };
  expect(nearest(p, 600, 610)).toBe("c");
  expect(nearest(p, 10, 10)).toBe("b");
  expect(nearest(p, 120, 90)).toBe("a");
  expect(nearest({}, 0, 0)).toBeNull();
});

test("AC-6: starSize は来たばかり 1、1 時間で 0.4、その間はだんだん小さく、それより前も 0.4", () => {
  const H = 3_600_000;
  expect(starSize(1000, 1000)).toBe(1);
  expect(starSize(0, H)).toBeCloseTo(0.4);
  expect(starSize(0, 10 * H)).toBeCloseTo(0.4);
  expect(starSize(0, 0.5 * H)).toBeCloseTo(0.7);
  expect(starSize(0, 0.25 * H)).toBeGreaterThan(starSize(0, 0.75 * H));
  expect(starSize(5000, 1000)).toBe(1);
});

test("AC-7: brightness は 3 段: 同じ地方 1、となり 0.7、遠い 0.45", () => {
  expect([brightness(1), brightness(2), brightness(3)]).toEqual([1, 0.7, 0.45]);
});

test("AC-8: thin は max 個まで。自分 → 一言のある星 → 来たのが新しい順に残す。足りれば全部", () => {
  const s = (id: string, word: string | null, arrivedAt: number) => ({ id, region: "", word, arrivedAt });
  const list = [
    s("old", null, 1),
    s("me", null, 2),
    s("w", "眠れない", 0),
    s("new", null, 9),
    s("mid", null, 5),
  ];
  expect(thin(list, 3, "me").map((x) => x.id)).toEqual(["me", "w", "new"]);
  expect(thin(list, 10, "me")).toHaveLength(5);
  expect(thin(list, 2, "nobody").map((x) => x.id)).toEqual(["w", "new"]);
});

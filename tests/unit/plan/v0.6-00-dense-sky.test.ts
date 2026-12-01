// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 (2026-12-01) の一番の弱点: 空が画面よりかなり広いのに星が少なく、14〜15 人いても 1 画面に 2〜4 個しか見えない。
// 人が少ない夜は、ほかの星を自分の星のまわり (人数に合わせた広さ) に散らす。人が多い夜は今までどおり空いっぱい。
// 「まばら」(互いに 70 以上・自分から 140 以上・格子に見えない) は変えない。
import { expect, test } from "vitest";
import { place, wrapDelta, WORLD } from "../../../src/sky";

const ids = (n: number, seed: number) => ["me", ...Array.from({ length: n }, (_, i) => `s${seed}-${i}`)];
/** 390 × 760 の画面 (自分の星が真ん中) に入る、自分以外の星の数。 */
function onScreen(n: number, seed: number): number {
  const p = place(ids(n, seed), "me");
  return Object.entries(p).filter(
    ([id, q]) =>
      id !== "me" &&
      Math.abs(wrapDelta(q.x - 600, WORLD.w)) <= 195 &&
      Math.abs(wrapDelta(q.y - 600, WORLD.h)) <= 380,
  ).length;
}
const mean = (n: number) => {
  let s = 0;
  for (let k = 0; k < 10; k++) s += onScreen(n, k);
  return s / 10;
};

test("AC-1: 15 人の夜は、自分を開いた画面に平均 8 個以上の星が見える", () => {
  expect(mean(15)).toBeGreaterThanOrEqual(8);
});

test("AC-2: 5 人の夜は、平均 3 個以上見える", () => {
  expect(mean(5)).toBeGreaterThanOrEqual(3);
});

test("AC-3: 散らす広さは sky.ts の spread(n): 少ないほど狭く、260 から 600 まで", async () => {
  const { spread } = await import("../../../src/sky");
  expect(spread(1)).toBe(260);
  expect(spread(15)).toBeLessThan(spread(40));
  expect(spread(150)).toBe(600);
  for (const n of [0, 3, 10, 30, 60, 100, 149]) {
    expect(spread(n)).toBeGreaterThanOrEqual(260);
    expect(spread(n)).toBeLessThanOrEqual(600);
  }
});

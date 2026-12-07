// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 星がどれも同じ 14px の大きさ。大きさは来た時間だが、3 時間かけて縮むので、いる人がほぼ同じに見える。
// 1 時間で 0.4 まで縮める (来たばかり 1、30 分で 0.7)。
import { expect, test } from "vitest";
import { starSize } from "../../../src/sky";

const M = 60_000;

test("AC-1: 来たばかり 1、30 分で 0.7、1 時間で 0.4、それより前も 0.4", () => {
  expect(starSize(0, 0)).toBe(1);
  expect(starSize(0, 30 * M)).toBeCloseTo(0.7);
  expect(starSize(0, 60 * M)).toBeCloseTo(0.4);
  expect(starSize(0, 5 * 60 * M)).toBeCloseTo(0.4);
});

test("AC-2: 10 分ごとに小さくなる (だんだん)", () => {
  for (let t = 0; t < 60; t += 10) expect(starSize(0, (t + 10) * M)).toBeLessThan(starSize(0, t * M));
});

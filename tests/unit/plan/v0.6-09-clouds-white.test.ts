// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 昼の雲が空より少し淡い水色で、ほとんど見えない。見本は真っ白な雲。
// 白さ (距離の 3 段) は残し、いちばん遠い雲でも 70% 以上の白にする: 白の割合 = 0.7 + 0.3 × --white。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: .cloud の --cloud-fill は白を (0.7 + 0.3 × --white) の割合で混ぜる", () => {
  const v = (prop(rule(".cloud"), "--cloud-fill") ?? "").replace(/\s+/g, " ");
  expect(v).toBe("color-mix(in srgb, #fff calc((0.7 + 0.3 * var(--white, 1)) * 100%), #6fa8dc)");
});

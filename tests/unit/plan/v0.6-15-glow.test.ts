// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 見本の金色 (#F2D9A0) の光、ぼかしの光が出ていない。
// 見本 (案 D): 金色の星の光は rgba(242,217,160,.7)、自分の星は白くはっきり光る。光の色のトークンを見本の強さにする。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: --gold-glow は見本の rgba(242, 217, 160, 0.7)", () => {
  expect(prop(rule(":root"), "--gold-glow")).toBe("rgba(242, 217, 160, 0.7)");
});

test("AC-2: --self-glow は rgba(255, 255, 255, 0.85)", () => {
  expect(prop(rule(":root"), "--self-glow")).toBe("rgba(255, 255, 255, 0.85)");
});

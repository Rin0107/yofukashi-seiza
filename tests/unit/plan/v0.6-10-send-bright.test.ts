// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 送るボタンが、入力欄が空のときくすんだ金色。見本は明るい金色。
// 押せないときも色は薄めず (opacity 1)、矢印の字だけを控えめにする。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 押せない ↑ も金色のまま (opacity: 1)、押せない印は cursor: default", () => {
  const r = rule(".word-form button:disabled");
  expect(prop(r, "opacity")).toBe("1");
  expect(prop(r, "cursor")).toBe("default");
  expect(prop(r, "background")).toBeNull();
});

test("AC-2: 押せない ↑ の矢印の字は、金色の上の字の色を 55% にしたもの", () => {
  expect(prop(rule(".word-form button:disabled"), "color")).toBe("color-mix(in srgb, #121528 55%, #f2d9a0)");
});

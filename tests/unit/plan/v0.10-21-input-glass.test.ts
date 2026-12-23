// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 夜の入力欄が濃い紺の板。見本は透けた淡いガラス。空のときの送るボタンの矢印も灰色に沈む (見本はいつも濃い紺)。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 夜の入力欄は見本の淡いガラスで、後ろの星をぼかす", () => {
  const r = rule(".word-form input");
  expect(prop(r, "background")).toBe("rgba(230, 232, 244, 0.08)");
  expect(prop(r, "backdrop-filter")).toBe("blur(8px)");
  expect(prop(r, "color")).toBe("#e6e8f4");
});
test("AC-2: 昼の入力欄は白いガラスと、読める placeholder", () => {
  expect(prop(rule('[data-sky="day"] .word-form input'), "background")).toBe("rgba(255, 255, 255, 0.55)");
  expect(prop(rule('[data-sky="day"] .word-form input::placeholder'), "color")).toBe("#4e6890");
});
test("AC-3: 空のときの ↑ も、字の色を薄めない", () => {
  expect(prop(rule(".word-form button:disabled"), "color")).toBeNull();
});

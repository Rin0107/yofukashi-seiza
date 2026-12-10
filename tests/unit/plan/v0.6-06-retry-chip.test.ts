// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 空を読めないときの「もう一度」のボタンがブラウザの既定のままの灰色の四角。
// 見本の部品 (金色の丸いチップ) にする。昼も同じ。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

const sel = '.sky-header [role="alert"] button';

test("AC-1: 知らせの中のボタンは金色の丸いチップ", () => {
  const r = rule(sel);
  expect(prop(r, "border-radius")).toBe("var(--r-pill)");
  expect(prop(r, "background")).toBe("var(--gold)");
  expect(prop(r, "color")).toBe("var(--on-gold)");
  expect(prop(r, "border")).toBe("0");
  expect(prop(r, "font")).toBe("inherit");
  expect(prop(r, "padding")).toBe("0 14px");
});

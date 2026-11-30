// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 「非表示にしました・元に戻す」がクリーム色の四角と紺の四角のボタンで、夜の画面から浮いている。
// 見本 (案 D): 丸い半透明のガラスの帯に、金色の字の「元に戻す」(地なし)。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 夜の知らせは、丸いガラスの帯・ぼかし・淡い字", () => {
  const r = rule(".toast");
  expect(prop(r, "background")).toBe("rgba(230, 232, 244, 0.14)");
  expect(prop(r, "backdrop-filter")).toBe("blur(6px)");
  expect(prop(r, "border-radius")).toBe("var(--r-pill)");
  expect(prop(r, "color")).toBe("var(--ink)");
});

test("AC-2: 「元に戻す」は地のない金色の太字 (押せる高さは 44px)", () => {
  const r = rule(".toast button");
  expect(prop(r, "background")).toBe("none");
  expect(prop(r, "color")).toBe("var(--gold)");
  expect(prop(r, "font-weight")).toBe("700");
  expect(prop(r, "min-height")).toBe("2.75rem");
});

test("AC-3: 昼の知らせは白いガラスに紺の字、「元に戻す」は青", () => {
  expect(prop(rule('[data-sky="day"] .toast'), "background")).toBe("rgba(255, 255, 255, 0.85)");
  expect(prop(rule('[data-sky="day"] .toast'), "color")).toBe("var(--day-ink)");
  expect(prop(rule('[data-sky="day"] .toast button'), "color")).toBe("#2a5ba8");
});

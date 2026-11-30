// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: 吹き出しがクリーム色の不透明な四角で、見本 (案 D) の半透明の暗いガラスと細い枠ではない。字も見本の字間・色と違う。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 夜の吹き出しは、半透明のガラス・細い淡い枠・ぼかし・見本の字", () => {
  const r = rule(".bubble");
  expect(prop(r, "background")).toBe("var(--glass)");
  expect(prop(r, "border")).toBe("1px solid var(--glass-line)");
  expect(prop(r, "backdrop-filter")).toBe("blur(4px)");
  expect(prop(r, "border-radius")).toBe("var(--r-card)");
  expect(prop(r, "color")).toBe("var(--ink)");
  expect(prop(r, "font-size")).toBe("13px");
  expect(prop(r, "line-height")).toBe("1.55");
});

test("AC-2: 地方と時間の行は淡い色・小さな字・字間 0.04em", () => {
  const r = rule(".bubble-meta");
  expect(prop(r, "color")).toBe("var(--muted)");
  expect(prop(r, "font-size")).toBe("10px");
  expect(prop(r, "letter-spacing")).toBe("0.04em");
});

test("AC-3: 一言のない吹き出し (こんばんは) は、ガラスがもっと淡い", () => {
  expect(prop(rule(".bubble:has(.bubble-word.hello)"), "background")).toBe("rgba(230, 232, 244, 0.07)");
});

test("AC-4: 昼の吹き出しは白いガラスに紺の字", () => {
  const r = rule('[data-sky="day"] .bubble');
  expect(prop(r, "background")).toBe("var(--day-glass)");
  expect(prop(r, "border-color")).toBe("rgba(255, 255, 255, 0.95)");
  expect(prop(r, "color")).toBe("var(--day-ink)");
  expect(prop(rule('[data-sky="day"] .bubble-meta'), "color")).toBe("var(--day-muted)");
});

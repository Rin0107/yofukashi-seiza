// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: ◎ が濃い紺の丸に白い線。昼は黒い丸。見本 (案 D) は、半透明の暗いガラスに金色の ◎、昼は白いガラスに紺の ◎。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 夜の ◎ は、半透明の暗いガラス・淡い枠・金色の印", () => {
  const r = rule(".home");
  expect(prop(r, "background")).toBe("rgba(18, 21, 40, 0.7)");
  expect(prop(r, "border")).toBe("1px solid var(--glass-line)");
  expect(prop(r, "color")).toBe("var(--gold)");
  expect(prop(r, "backdrop-filter")).toBe("blur(4px)");
  expect(prop(r, "border-radius")).toBe("50%");
});

test("AC-2: 昼の ◎ は白いガラスに紺の印", () => {
  const r = rule('[data-sky="day"] .home');
  expect(prop(r, "background")).toBe("var(--day-glass)");
  expect(prop(r, "color")).toBe("var(--day-accent)");
});

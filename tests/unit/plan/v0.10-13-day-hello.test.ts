// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 昼、一言のない吹き出しの地がほぼ透明で枠だけに見える (夜用の :has の決まりが昼に勝つ)。見本は白 82%。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 昼の「こんにちは」の吹き出しも白いガラス", () => {
  expect(prop(rule('[data-sky="day"] .bubble:has(.bubble-word.hello)'), "background")).toBe(
    "var(--day-glass)",
  );
});
test("AC-2: 昼の「こんにちは」の字は、薄めず昼の補足の色で読める", () => {
  const r = rule('[data-sky="day"] .bubble-word.hello');
  expect(prop(r, "opacity")).toBe("1");
  expect(prop(r, "color")).toBe("var(--day-muted)");
});

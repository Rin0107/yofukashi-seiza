// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: 空が平らな単色の紺で、見本 (案 D) の上から下へのグラデーションがない。昼も平らな青。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

const bg = (sel: string) => {
  const r = rule(sel);
  return prop(r, "background") ?? prop(r, "background-image") ?? "";
};

test("AC-1: 夜の空 (.sky) は、上が明るい紺から下の深い紺への放射のグラデーション (見本の値)", () => {
  const b = bg(".sky");
  expect(b).toMatch(/^radial-gradient\(\s*130% 80% at 50% 0%/);
  expect(b).toContain("var(--sky-top) 0%");
  expect(b).toContain("var(--sky-bottom) 70%");
});

test("AC-2: 昼の空は、上の青から下の白っぽい青への縦のグラデーション (見本の 4 色)", () => {
  const b = bg('[data-sky="day"] .sky');
  expect(b).toMatch(/^linear-gradient\(\s*180deg/);
  for (const v of ["var(--day-top) 0%", "var(--day-mid) 45%", "var(--day-low) 80%", "var(--day-bottom) 100%"])
    expect(b, v).toContain(v);
});

test("AC-3: 空の文字の色も変数 (夜 --ink・昼 --day-ink)", () => {
  expect(prop(rule(".sky-header"), "color")).toBe("var(--ink)");
  expect(prop(rule('[data-sky="day"] .sky-header'), "color")).toBe("var(--day-ink)");
});

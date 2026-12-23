// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 昼でも設定のシートが夜の紺のままで、昼の空の上で浮いている。昼は見本の白い板と紺の字にする。
import { expect, test } from "vitest";
import { contrast, prop, rule } from "./css";

const D = '[data-sky="day"] ';

test("AC-1: 昼のシートは白い板 (--day-field) に紺の字", () => {
  const r = rule(D + ".sheet");
  expect(prop(r, "background")).toBe("var(--day-field)");
  expect(prop(r, "color")).toBe("var(--day-ink)");
  expect(prop(r, "border-top-color")).toBe("#d5e0ee");
});
test("AC-2: 昼のシートの中の淡い枠のボタンとチップも、紺の字と青みの枠", () => {
  for (const s of [".sheet .btn-quiet", ".sheet .chip"]) {
    expect(prop(rule(D + s), "color"), s).toBe("var(--day-ink)");
    expect(prop(rule(D + s), "border-color"), s).toBe("#b9cbe2");
  }
  expect(prop(rule(D + ".sheet .region-picker legend"), "color")).toBe("var(--day-muted)");
  expect(contrast("#4e6890", "#f4f8fc")).toBeGreaterThanOrEqual(4.5);
});
test("AC-3: 選んだチップと決めるボタンは昼の濃い青に白い字", () => {
  for (const s of [".sheet .chip:has(input:checked)", ".sheet .btn-primary"]) {
    expect(prop(rule(D + s), "background"), s).toBe("var(--day-accent)");
    expect(prop(rule(D + s), "color"), s).toBe("#ffffff");
  }
  expect(contrast("#ffffff", "#2a4a7a")).toBeGreaterThanOrEqual(4.5);
});

test("AC-4: 昼のシートの中のリンクも、白い板の上で読める色 (開いたあとも)", () => {
  for (const s of [".sheet a", ".sheet a:visited"])
    expect(prop(rule(D + s), "color"), s).toBe("var(--day-accent)");
  expect(prop(rule(D + ".sheet a.btn-primary:visited"), "color")).toBe("#ffffff");
  expect(prop(rule(D + ".sheet a.btn-quiet:visited"), "color")).toBe("var(--day-ink)");
});

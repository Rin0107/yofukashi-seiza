// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: ⋯ のポップアップ「非表示」が吹き出しの一言の上にかぶさり、一言が読めなくなる。
// 見本 (案 D): ⋯ のすぐ下、吹き出しの外に出る小さな暗い板 (細い枠・影)。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: メニューは吹き出しの上の外 (bottom: calc(100% + 6px)) に出て、一言にかぶさらない", () => {
  const r = rule(".menu");
  expect(prop(r, "position")).toBe("absolute");
  expect(prop(r, "bottom")).toBe("calc(100% + 6px)");
  expect(prop(r, "right")).toBe("0");
});

test("AC-2: 見本の色 (板 --pop・淡い枠・角 --r-card・影)", () => {
  const r = rule(".menu");
  expect(prop(r, "background")).toBe("var(--pop)");
  expect(prop(r, "border")).toBe("1px solid var(--glass-line)");
  expect(prop(r, "border-radius")).toBe("var(--r-card)");
  expect(prop(r, "box-shadow")).toBe("0 8px 20px rgba(0, 0, 0, 0.45)");
  expect(prop(rule('.menu [role="menuitem"]'), "color")).toBe("var(--ink)");
});

test("AC-3: 昼のメニューは白い板に紺の字", () => {
  const r = rule('[data-sky="day"] .menu');
  expect(prop(r, "background")).toBe("#ffffff");
  expect(prop(r, "border-color")).toBe("#d5e0ee");
  expect(prop(rule('[data-sky="day"] .menu [role="menuitem"]'), "color")).toBe("var(--day-ink)");
});

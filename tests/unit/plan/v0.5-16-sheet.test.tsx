// @vitest-environment happy-dom
// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: 設定のシートが白地にブラウザ既定の灰色のボタンで、夜の画面から完全に浮いている。
// 見本 (案 D) の調子で、ボタンを 2 段 (.btn-primary 金色の丸・.btn-quiet 淡い枠の丸) に決め、シートは夜の板にする。
import { readFileSync } from "node:fs";
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

test("AC-1: シートは夜の板 (--pop) に淡い字 (--ink)、上の角は丸く、上に淡い線", () => {
  const r = rule(".sheet");
  expect(prop(r, "background")).toBe("var(--pop)");
  expect(prop(r, "color")).toBe("var(--ink)");
  expect(prop(r, "border-top")).toBe("1px solid var(--glass-line)");
  expect(prop(r, "border-radius")).toBe("16px 16px 0 0");
});

test("AC-2: ボタンの 2 段 (.btn-primary・.btn-quiet) は丸く、見本の色", () => {
  const p = rule(".btn-primary");
  expect(prop(p, "background")).toBe("var(--gold)");
  expect(prop(p, "color")).toBe("var(--on-gold)");
  expect(prop(p, "border")).toBe("0");
  expect(prop(p, "border-radius")).toBe("var(--r-pill)");
  expect(prop(p, "min-height")).toBe("2.75rem");
  const q = rule(".btn-quiet");
  expect(prop(q, "background")).toBe("transparent");
  expect(prop(q, "color")).toBe("var(--ink)");
  expect(prop(q, "border")).toBe("1px solid var(--glass-line)");
  expect(prop(q, "border-radius")).toBe("var(--r-pill)");
  expect(prop(q, "min-height")).toBe("2.75rem");
});

test("AC-3: 設定の「閉じる」は .btn-primary、規約・ポリシー・非表示をすべて戻すは .btn-quiet", async () => {
  setup();
  const el = await render();
  await click(button(el.querySelector("header") as Element, "設定"));
  const sheet = dialog("設定") as Element;
  expect(button(sheet, "閉じる")?.className).toBe("btn-primary");
  for (const t of ["利用規約", "プライバシーポリシー", "非表示をすべて戻す"])
    expect(button(sheet, t)?.className, t).toBe("btn-quiet");
});

test("AC-4: design-system.md の「部品」に 2 段のボタンが書いてある", () => {
  const md = readFileSync("docs/design-system.md", "utf8");
  expect(md).toContain("`.btn-primary`");
  expect(md).toContain("`.btn-quiet`");
});

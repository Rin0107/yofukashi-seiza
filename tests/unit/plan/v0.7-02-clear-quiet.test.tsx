// @vitest-environment happy-dom
// 計画 v0.7 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 5 [design]: 「ひとことを消す」が下線付きの文字リンクで、ボタンの 2 段 (.btn-primary・.btn-quiet) から外れて浮いている。
// .btn-quiet (淡い枠の丸) にそろえる。小さめの字のまま、置き場所 (入力欄の上の行の右) は変えない。
import { afterEach, expect, test } from "vitest";
import { button, click, render, setup, teardown, type } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

test("AC-1: 一言を置いたあとの「ひとことを消す」は btn-quiet と word-clear の 2 つの class", async () => {
  setup();
  const el = await render();
  const form = el.querySelector('form[aria-label="ひとことを置く"]') as HTMLFormElement;
  await type(form.querySelector('input[aria-label="ひとこと"]'), "眠れない");
  await click(button(form, "置く"));
  const c = button(el, "ひとことを消す");
  expect(c?.classList.contains("btn-quiet")).toBe(true);
  expect(c?.classList.contains("word-clear")).toBe(true);
});

test("AC-2: 下線の文字リンクでなく、淡い枠の透けた丸", () => {
  const r = rule(".word-form .word-clear");
  expect(prop(r, "text-decoration")).toBeNull();
  expect(prop(r, "border")).toBe("1px solid var(--glass-line)");
  expect(prop(r, "background")).toBe("transparent");
  expect(prop(r, "border-radius")).toBe("var(--r-pill)");
  expect(prop(r, "color")).toBe("var(--ink)");
});

test("AC-3: 昼は昼の字の色と白い枠", () => {
  const r = rule('[data-sky="day"] .word-form .word-clear');
  expect(prop(r, "color")).toBe("var(--day-ink)");
  expect(prop(r, "border-color")).toBe("rgba(255, 255, 255, 0.9)");
});

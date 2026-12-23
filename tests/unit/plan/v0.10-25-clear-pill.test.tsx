// @vitest-environment happy-dom
// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない) (v0.9 の #231 を引き継いで、地のあるガラスにした)
// 評価 8 [design]: 「ひとことを消す」に地がなく、星が字のすぐ下に重なって見える。太字の下線で、見本の静かな部品から浮く。
import { afterEach, expect, test } from "vitest";
import { button, click, render, setup, teardown, type } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

test("AC-1: 「ひとことを消す」は btn-quiet と word-clear", async () => {
  setup();
  const el = await render();
  const form = el.querySelector('form[aria-label="ひとことを置く"]') as HTMLFormElement;
  await type(form.querySelector('input[aria-label="ひとこと"]'), "眠れない");
  await click(button(form, "置く"));
  const c = button(el, "ひとことを消す");
  expect(c?.classList.contains("btn-quiet")).toBe(true);
  expect(c?.classList.contains("word-clear")).toBe(true);
});
test("AC-2: 夜は ◎ と同じ暗いガラスの丸、細い字、下線なし", () => {
  const r = rule(".word-form .word-clear");
  expect(prop(r, "text-decoration")).toBeNull();
  expect(prop(r, "border")).toBe("1px solid var(--glass-line)");
  expect(prop(r, "background")).toBe("rgba(18, 21, 40, 0.7)");
  expect(prop(r, "backdrop-filter")).toBe("blur(4px)");
  expect(prop(r, "border-radius")).toBe("var(--r-pill)");
  expect(prop(r, "color")).toBe("var(--ink)");
  expect(prop(r, "font-weight")).toBe("400");
});
test("AC-3: 昼は白いガラスに紺の字", () => {
  const r = rule('[data-sky="day"] .word-form .word-clear');
  expect(prop(r, "background")).toBe("var(--day-glass)");
  expect(prop(r, "border-color")).toBe("rgba(255, 255, 255, 0.9)");
  expect(prop(r, "color")).toBe("var(--day-ink)");
});

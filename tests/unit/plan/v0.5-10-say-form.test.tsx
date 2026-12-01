// @vitest-environment happy-dom
// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: 送るボタンが灰色の「置く」の四角。見本 (案 D) は金色の丸い ↑ だけ。placeholder は「ひとこと」(360px で切れない)。
import { afterEach, expect, test } from "vitest";
import { button, render, setup, teardown, type } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

const form = (el: Element) => el.querySelector('form[aria-label="ひとことを置く"]') as HTMLFormElement;

test("AC-1: 送るボタンは「↑」の字で、読み上げの名前は「置く」", async () => {
  setup();
  const el = await render();
  const b = form(el).querySelector('button[type="submit"]') as HTMLButtonElement;
  expect(b.textContent?.trim()).toBe("↑");
  expect(b.getAttribute("aria-label")).toBe("置く");
  expect(button(form(el), "置く")).toBe(b);
});

test("AC-2: 入力欄の placeholder は「ひとこと」", async () => {
  setup();
  const el = await render();
  expect(form(el).querySelector("input")?.getAttribute("placeholder")).toBe("ひとこと");
});

test("AC-3: ↑ は 44px の金色の丸 (見本の色)", () => {
  const r = rule(".word-form button");
  expect(prop(r, "width")).toBe("44px");
  expect(prop(r, "height")).toBe("44px");
  expect(prop(r, "border-radius")).toBe("50%");
  expect(prop(r, "background")).toBe("#f2d9a0");
  expect(prop(r, "color")).toBe("#121528");
  const day = rule('[data-sky="day"] .word-form button');
  expect(prop(day, "background")).toBe("#ffffff");
  expect(prop(day, "color")).toBe("#2a4a7a");
});

test("AC-4: 入力欄は見本の色 (夜 #1a2040 に #e6e8f4・昼 #f4f8fc に #13233d)、枠は淡い線", () => {
  const n = rule(".word-form input");
  expect(prop(n, "background")).toBe("#1a2040");
  expect(prop(n, "color")).toBe("#e6e8f4");
  expect(prop(n, "border")).toBe("1px solid var(--glass-line)");
  const d = rule('[data-sky="day"] .word-form input');
  expect(prop(d, "background")).toBe("#f4f8fc");
  expect(prop(d, "color")).toBe("#13233d");
});

test("AC-5: 字数 (n/25) は打っているときだけ出す", async () => {
  setup();
  const el = await render();
  expect(form(el).querySelector(".word-count")).toBeNull();
  await type(form(el).querySelector("input"), "眠れない");
  expect(form(el).querySelector(".word-count")?.textContent).toBe("4/25");
});

// @vitest-environment happy-dom
// 計画 v0.7 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 5: 一言の欄は maxlength=25 なので、26 字目が知らせなしに黙って切られる。
// 25 字に届いたら「ひとことは 25 字までです」と知らせる (maxLength は前のテスト v0.1-17 のとおり 25 のまま)。
import { afterEach, expect, test } from "vitest";
import { render, setup, teardown, type } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

const form = (el: Element) => el.querySelector('form[aria-label="ひとことを置く"]') as HTMLFormElement;
const input = (el: Element) => form(el).querySelector('input[aria-label="ひとこと"]') as HTMLInputElement;
const limit = (el: Element) => form(el).querySelector('.word-limit[role="status"]');

test("AC-1: 24 字では知らせない", async () => {
  setup();
  const el = await render();
  await type(input(el), "あ".repeat(24));
  expect(limit(el)).toBeNull();
  expect(form(el).querySelector(".word-count")?.hasAttribute("data-full")).toBe(false);
});

test("AC-2: 25 字に届くと「ひとことは 25 字までです」と知らせ、字数に data-full が付く", async () => {
  setup();
  const el = await render();
  await type(input(el), "あ".repeat(25));
  expect(limit(el)?.textContent).toBe("ひとことは 25 字までです");
  expect(form(el).querySelector(".word-count")?.hasAttribute("data-full")).toBe(true);
});

test("AC-3: 知らせは入力欄の上の行に、小さな金色の字", () => {
  const r = rule(".word-limit");
  expect(prop(r, "flex-basis")).toBe("100%");
  expect(prop(r, "order")).toBe("-1");
  expect(prop(r, "margin")).toBe("0");
  expect(prop(r, "font-size")).toBe("0.75rem");
  expect(prop(r, "color")).toBe("var(--gold)");
  expect(prop(rule('[data-sky="day"] .word-limit'), "color")).toBe("var(--day-accent)");
});

// @vitest-environment happy-dom
// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3: 昼でも一言のない人が「こんばんは」と出る (13 時の空で「わたし こんばんは」)。昼は「こんにちは」。
import { afterEach, expect, test } from "vitest";
import { bubble, click, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

const NOON = Date.UTC(2026, 10, 28, 4, 0); // 日本時間 13:00
const word = (el: Element) => bubble(el)?.querySelector(".bubble-word");

test("AC-1: 昼、一言のない自分の吹き出しは「こんにちは」(淡い字の .hello のまま)", async () => {
  setup({ at: NOON });
  const el = await render();
  expect(word(el)?.textContent).toBe("こんにちは");
  expect(word(el)?.classList.contains("hello")).toBe(true);
});

test("AC-2: 昼、一言のないほかの人の雲も「こんにちは」", async () => {
  setup({ at: NOON });
  const el = await render();
  await click(star(el, "s-touhoku"));
  expect(word(el)?.textContent).toBe("こんにちは");
});

test("AC-3: 夜は今までどおり「こんばんは」", async () => {
  setup();
  const el = await render();
  expect(word(el)?.textContent).toBe("こんばんは");
});

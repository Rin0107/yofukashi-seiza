// @vitest-environment happy-dom
// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [security]: 規約とポリシーを変えたのに版が 1 のまま。「変えるときは、もう一度同意をもらいます」の約束を守る。
import { afterEach, expect, test } from "vitest";
import { TERMS_VERSION } from "../../../src/terms";
import { button, click, render, setup, teardown } from "./app-harness";

afterEach(teardown);

test("AC-1: 版は 2 以上", () => {
  expect(TERMS_VERSION).toBeGreaterThanOrEqual(2);
});

test("AC-2: 版 1 に同意した端末には、もう一度同意の画面。変わったことが 1 文で分かり、地方は残る", async () => {
  const w = setup();
  localStorage.setItem("yofukashi-seiza:agreed", "1");
  const el = await render();
  expect(el.querySelector("main.consent")).not.toBeNull();
  expect(el.querySelector(".terms-changed")?.textContent).toBe(
    "規約とプライバシーポリシーが変わりました。もう一度、読んで同意してください。",
  );
  expect(w.calls).toEqual([]);
  await click(el.querySelector('input[type="checkbox"]'));
  await click(button(el, "はじめる"));
  expect(localStorage.getItem("yofukashi-seiza:agreed")).toBe(String(TERMS_VERSION));
  expect(localStorage.getItem("yofukashi-seiza:region")).toBe(JSON.stringify("関東"));
});

test("AC-3: 初めての人には「変わりました」を出さない", async () => {
  setup({ agreed: false });
  const el = await render();
  expect(el.querySelector("main.consent")).not.toBeNull();
  expect(el.querySelector(".terms-changed")).toBeNull();
});

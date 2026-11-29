// @vitest-environment happy-dom
// 計画 v0.2 の受け入れテスト (wk が sha256 で固定する。変えない)
// 読み上げでも「今起きている人の数」と、自動で出る真ん中の星の一言が伝わる (aria-live)。
import { afterEach, expect, test } from "vitest";
import { bubble, render, setup, teardown } from "./app-harness";

afterEach(teardown);

test("AC-1: 上の数の言葉 (header) は aria-live=polite", async () => {
  setup();
  const el = await render();
  const h = el.querySelector("header");
  expect(h?.textContent).toContain("214");
  expect(h?.getAttribute("aria-live")).toBe("polite");
});

test("AC-2: 吹き出し ([aria-label=ひとこと]) は aria-live=polite", async () => {
  setup();
  const el = await render();
  expect(bubble(el)?.getAttribute("aria-live")).toBe("polite");
});

test("AC-3: 空の星のボタンは type=button で、Tab で移れる (tabindex=-1 にしない)", async () => {
  setup();
  const el = await render();
  const stars = [...el.querySelectorAll("button[data-star]")];
  expect(stars.length).toBeGreaterThan(0);
  for (const s of stars) {
    expect(s.getAttribute("type")).toBe("button");
    expect(s.getAttribute("tabindex")).not.toBe("-1");
  }
});

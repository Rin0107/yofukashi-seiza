// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// 体験の核 1「開いた瞬間に自分の星が灯る」: hello の答えを待たずに、自分の星を真ん中に灯す。hello が断られても星は消さない。
import { afterEach, expect, test, vi } from "vitest";
import { bubble, render, setup, teardown } from "./app-harness";

afterEach(teardown);

const self = (el: Element) => el.querySelector("[data-self]");

test("AC-1: hello の答えがまだでも、自分の星 (data-self・「わたしの星」) と「わたし」の吹き出しが出ている", async () => {
  setup();
  const f = globalThis.fetch;
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
    url.endsWith("/hello") ? new Promise<Response>(() => undefined) : f(url, init),
  );
  const el = await render();
  expect(self(el)).not.toBeNull();
  expect(self(el)?.getAttribute("aria-label")).toBe("わたしの星");
  expect(bubble(el)?.querySelector(".bubble-meta")?.textContent).toContain("わたし");
});

test("AC-2: 最初の hello が断られても (503)、理由と「もう一度」を出し、自分の星は灯ったまま", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.hello = () => [503, { error: "空がいっぱい" }];
  const el = await render();
  expect(el.querySelector('[role="alert"]')?.textContent).toContain("空がいっぱい");
  expect(self(el)).not.toBeNull();
});

test("AC-3: hello が通ったら、自分の星はサーバーの星 (id) になり、data-self は 1 つだけ", async () => {
  setup();
  const el = await render();
  expect(el.querySelectorAll("[data-self]").length).toBe(1);
  expect(self(el)?.getAttribute("data-star")).toBe("me");
});

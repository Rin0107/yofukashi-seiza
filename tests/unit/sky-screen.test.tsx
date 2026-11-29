// @vitest-environment happy-dom
// 空の画面の読み込み中と失敗: 読めていないあいだは人数を出さず、失敗したらもう一度読める。
import { afterEach, expect, test, vi } from "vitest";
import { button, click, render, setup, star, teardown, type Handler } from "./plan/app-harness";

afterEach(teardown);

test("sky が失敗すると、人数を出さずに「空を読めなかった」と「もう一度読む」。押すと読み直して人数が出る", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  const sky = w.routes.sky as Handler;
  w.routes.sky = () => [500, { error: "だめ" }];
  const el = await render();
  const header = el.querySelector("header") as HTMLElement;
  expect(header.textContent).not.toContain("人起きてる");
  expect(header.querySelector('[role="alert"]')?.textContent).toContain("空を読めなかった");
  expect(el.querySelectorAll("[data-star]").length).toBe(0);
  w.routes.sky = sky;
  await click(button(el, "もう一度読む"));
  expect(header.textContent).toContain("今 214 人起きてる");
  expect(header.querySelector('[role="alert"]')).toBeNull();
  expect(star(el, "me")).not.toBeNull();
});

test("hello が失敗しても「空を読めなかった」", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.hello = () => [500, { error: "だめ" }];
  const el = await render();
  expect(el.querySelector('[role="alert"]')?.textContent).toContain("空を読めなかった");
  expect(el.querySelector("header")?.textContent).not.toContain("人起きてる");
});

test("読めるまでは「空を読んでいます…」で、人数は出さない", async () => {
  setup();
  const fetch = globalThis.fetch;
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
    url.endsWith("/sky") ? new Promise<Response>(() => undefined) : fetch(url, init),
  );
  const el = await render();
  expect(el.querySelector("header")?.textContent).toBe("空を読んでいます…");
});

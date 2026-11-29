// @vitest-environment happy-dom
// 空の画面の読み込み中と失敗: 読めていないあいだは人数を出さず、失敗したらもう一度読める。
import { act } from "react";
import { afterEach, expect, test, vi } from "vitest";
import {
  advance,
  button,
  click,
  drag,
  render,
  setup,
  star,
  teardown,
  type Handler,
} from "./plan/app-harness";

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

const view = (el: Element) => {
  const s = el.querySelector('[aria-label="空"]') as HTMLElement;
  return [Number(s.dataset.x), Number(s.dataset.y)];
};

test("5px 未満の動きはタップで、空は動かない。押していない指の動きも無視する", async () => {
  setup();
  const el = await render();
  await drag(el, 3, 3);
  expect(view(el)).toEqual([600, 600]);
  const sky = el.querySelector('[aria-label="空"]') as HTMLElement;
  await act(async () => {
    sky.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientX: 0, clientY: 0, pointerId: 1 }),
    );
  });
  expect(view(el)).toEqual([600, 600]);
});

test("戻っている途中に空を押すと、戻るのをやめて指に従う。端をまたぐ近い向きに戻る", async () => {
  setup();
  const el = await render();
  await drag(el, 0, -700);
  expect(view(el)).toEqual([600, 100]);
  await click(button(el, "自分の星へ戻る"));
  await advance(16 * 5);
  const [, y] = view(el);
  expect(y).toBeGreaterThan(100);
  expect(y).toBeLessThan(600);
  await drag(el, 0, 0);
  await advance(1000);
  expect(view(el)).toEqual([600, y]);
});

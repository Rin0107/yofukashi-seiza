// @vitest-environment happy-dom
// 空の画面の読み込み中と失敗: 読めていないあいだは人数を出さず、失敗したらもう一度読める。
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { HELLO_MS, SKY_MS, SkyScreen } from "../../src/SkyScreen";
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
  expect(el.querySelectorAll("[data-star]").length).toBe(1);
  expect(star(el, "me")).not.toBeNull();
  w.routes.sky = sky;
  await click(button(el, "もう一度読む"));
  expect(header.textContent).toContain("214 人が起きています");
  expect(header.querySelector('[role="alert"]')).toBeNull();
  expect(star(el, "me")).not.toBeNull();
});

test("最初の hello が失敗したら、サーバーの理由と「もう一度」。人数は出さない", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.hello = () => [500, { error: "だめ" }];
  const el = await render();
  expect(el.querySelector('[role="alert"]')?.textContent).toContain("だめ");
  expect(button(el, "もう一度")).toBeDefined();
  expect(el.querySelector("header")?.textContent).not.toContain("人起きてる");
});

test("hello が通信で落ちたら (理由がない)、決まった文を出す", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  setup();
  const fetch = globalThis.fetch;
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
    url.endsWith("/hello") ? Promise.reject(new TypeError("Failed to fetch")) : fetch(url, init),
  );
  const el = await render();
  expect(el.querySelector('[role="alert"]')?.textContent).toContain(
    "空に入れなかった。通信をたしかめてください。",
  );
});

test("2 回目からの hello が失敗しても、空はそのまま", async () => {
  const w = setup();
  const el = await render();
  w.routes.hello = () => [500, { error: "だめ" }];
  await advance(HELLO_MS);
  expect(el.querySelector('[role="alert"]')).toBeNull();
  expect(el.querySelector("header")?.textContent).toContain("214 人が起きています");
  expect(star(el, "me")).not.toBeNull();
});

test("最初の sky が失敗しても、1 分後に読めたら空が出る", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  const sky = w.routes.sky as Handler;
  w.routes.sky = () => [500, { error: "だめ" }];
  const el = await render();
  expect(el.querySelector('[role="alert"]')).not.toBeNull();
  w.routes.sky = sky;
  await advance(SKY_MS);
  expect(el.querySelector('[role="alert"]')).toBeNull();
  expect(el.querySelector("header")?.textContent).toContain("214 人が起きています");
});

test("閉じたら hello も sky も呼ばない (後片付けで interval を止める)", async () => {
  const w = setup();
  const el = document.createElement("div");
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => root.render(<SkyScreen />));
  await advance(0);
  expect(w.calls.filter((c) => c.startsWith("POST hello")).length).toBe(1);
  await act(async () => root.unmount());
  const n = w.calls.length;
  await advance(10 * HELLO_MS);
  expect(w.calls.length).toBe(n);
});

test("読めるまでは「空を読んでいます…」で、人数は出さない", async () => {
  setup();
  const fetch = globalThis.fetch;
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
    url.endsWith("/sky") ? new Promise<Response>(() => undefined) : fetch(url, init),
  );
  const el = await render();
  const header = el.querySelector("header") as HTMLElement;
  // 日時 (.clock) は読み込み中も出す (#90)。人数は出さない
  expect(header.querySelector("p")?.textContent).toBe("空を読んでいます…");
  expect(header.querySelector(".count")).toBeNull();
  expect(header.querySelector("time.clock")).not.toBeNull();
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

test("開いたままでも時計は進む (10 秒ごと)", async () => {
  setup();
  const el = await render();
  const clock = () => el.querySelector("time.clock")?.getAttribute("datetime");
  const first = clock();
  await advance(3 * 60_000);
  const later = clock();
  expect(later).not.toBe(first);
  expect(new Date(later as string).getTime() - new Date(first as string).getTime()).toBeGreaterThanOrEqual(
    2 * 60_000,
  );
});

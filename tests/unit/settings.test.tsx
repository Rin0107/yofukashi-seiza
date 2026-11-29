// @vitest-environment happy-dom
// 設定のシート: 地方を変えたときの失敗、非表示をすべて戻すときの知らせ、読み込み中でも開けること。
import { act } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { bubble, button, click, dialog, render, settle, setup, star, teardown } from "./plan/app-harness";

afterEach(teardown);

const open = (el: Element) => click(button(el.querySelector("header") as Element, "設定"));
const radio = (label: string) =>
  [...(dialog("設定") as Element).querySelectorAll('input[type="radio"]')].find(
    (x) => x.closest("label")?.textContent?.trim() === label,
  );

test("地方を変えたときの hello がサーバーの失敗なら、console.warn に残し、地方は端末に残り、空と自分の星はそのまま", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  const el = await render();
  w.routes.hello = () => [500, { error: "だめ" }];
  await open(el);
  await click(radio("近畿"));
  expect(localStorage.getItem("yofukashi-seiza:region")).toBe(JSON.stringify("近畿"));
  expect((radio("近畿") as HTMLInputElement).checked).toBe(true);
  expect(el.querySelector('[role="alert"]')).toBeNull();
  expect(star(el, "me")).not.toBeNull();
  expect(warn).toHaveBeenCalledWith("地方を変えて灯し直せなかった");
  expect(error).not.toHaveBeenCalledWith("地方を変えて灯し直すところで想定外の失敗");
});

test("地方を変えたときの hello が通信で落ちても console.warn (前の星のまま)", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  setup();
  const el = await render();
  const fetch = globalThis.fetch;
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
    url.endsWith("/hello") ? Promise.reject(new TypeError("Failed to fetch")) : fetch(url, init),
  );
  await open(el);
  await click(radio("近畿"));
  expect(warn).toHaveBeenCalledWith("地方を変えて灯し直せなかった");
  expect(star(el, "me")).not.toBeNull();
});

test("地方を変えたときの hello の答えの形が違う (想定外) なら console.error に出す", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  const el = await render();
  w.routes.hello = () => [200, { id: 1 }];
  await open(el);
  await click(radio("近畿"));
  expect(error).toHaveBeenCalledWith("地方を変えて灯し直すところで想定外の失敗");
  expect(warn).not.toHaveBeenCalled();
  expect(star(el, "me")).not.toBeNull();
});

test("地方を続けて変えたら、最後の hello の答えだけを自分の星に使う (古い答えが後から来ても上書きしない)", async () => {
  const w = setup();
  // 空に自分の行がないとき、自分の星は hello の答え (地方) から描く
  w.sky = { ...w.sky, stars: w.sky.stars.filter((s) => s.id !== "me") };
  const el = await render();
  const fetch = globalThis.fetch;
  const waiting: { region: string; done: () => void }[] = [];
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (!url.endsWith("/hello")) return fetch(url, init);
    const { region } = JSON.parse(init?.body as string) as { region: string };
    return new Promise<Response>((resolve) => {
      waiting.push({
        region,
        done: () =>
          resolve(new Response(JSON.stringify({ id: "me", arrivedAt: Date.now(), region }), { status: 200 })),
      });
    });
  });
  await open(el);
  await click(radio("近畿"));
  await click(radio("東北"));
  const [kinki, touhoku] = waiting as [(typeof waiting)[0], (typeof waiting)[0]];
  expect([kinki.region, touhoku.region]).toEqual(["近畿", "東北"]);
  await act(async () => touhoku.done());
  await settle();
  await act(async () => kinki.done());
  await settle();
  // 自分の星の地方は端末の地方 (東北) と同じ = 同じ地方の段 (1)。古い近畿の答えなら 1 にならない
  expect(localStorage.getItem("yofukashi-seiza:region")).toBe(JSON.stringify("東北"));
  expect(star(el, "me")?.dataset.tier).toBe("1");
});

test("地方を変えると、その地方で明るさの段を決め直す (近畿の星が同じ地方になる)", async () => {
  setup();
  const el = await render();
  expect(star(el, "s-kinki")?.dataset.tier).not.toBe("1");
  await open(el);
  await click(radio("近畿"));
  expect(star(el, "s-kinki")?.dataset.tier).toBe("1");
});

test("「非表示をすべて戻す」で「元に戻す」の知らせも消す", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  await click(bubble(el)?.querySelector('[aria-label="その他"]'));
  await click(document.querySelector('[role="menuitem"]'));
  expect(el.querySelector('[role="status"]')).not.toBeNull();
  await open(el);
  await click(button(dialog("設定") as Element, "非表示をすべて戻す"));
  expect(el.querySelector('[role="status"]')).toBeNull();
  expect(star(el, "s-kinki")).not.toBeNull();
});

test("空を読めないあいだも ⚙ から設定を開ける (規約とポリシーはいつでも読める)", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.sky = () => [500, { error: "だめ" }];
  const el = await render();
  expect(el.querySelector('[role="alert"]')).not.toBeNull();
  await open(el);
  await click(button(dialog("設定") as Element, "利用規約"));
  expect(dialog("利用規約")).not.toBeNull();
});

// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 一言を置く (体験の核 3)。持ち主:「文字数は25字以内にして」「新しいの投稿したら更新される感じで。最大一つだけ」。
// 個人が分かる文は、端末でも送る前に止める (持ち主の最重要の指定)。
import { afterEach, expect, test } from "vitest";
import { bubble, button, click, render, setup, teardown, type } from "./app-harness";

afterEach(teardown);

const form = (el: Element) => el.querySelector('form[aria-label="ひとことを置く"]') as HTMLFormElement;
const input = (el: Element) => form(el).querySelector('input[aria-label="ひとこと"]') as HTMLInputElement;
const puts = (w: { calls: string[] }) => w.calls.filter((c) => c.startsWith("PUT word"));

test("AC-1: 入力は 25 字まで (maxLength) で、字数は打つと「n/25」で出す", async () => {
  setup();
  const el = await render();
  expect(input(el).maxLength).toBe(25);
  expect(form(el).textContent).not.toContain("/25");
  await type(input(el), "眠れない");
  expect(form(el).textContent).toContain("4/25");
});

test("AC-2: 「置く」で PUT /api/word を送り、入力が空になり、わたしの吹き出しに出る", async () => {
  const w = setup();
  const el = await render();
  await type(input(el), "  眠れない ");
  await click(button(form(el), "置く"));
  expect(puts(w)).toHaveLength(1);
  const body = JSON.parse((puts(w)[0] as string).slice("PUT word ".length)) as Record<string, unknown>;
  expect(body).toMatchObject({ word: "眠れない", terms: 1 });
  expect(body.key).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(input(el).value).toBe("");
  expect(bubble(el)?.querySelector(".bubble-meta")?.textContent).toContain("わたし");
  expect(bubble(el)?.querySelector(".bubble-word")?.textContent).toBe("眠れない");
});

test("AC-3: 個人が分かる文は送らずに止め、何が見つかったかを出す", async () => {
  const w = setup();
  const el = await render();
  await type(input(el), "yoru@example.com まで");
  await click(button(form(el), "置く"));
  expect(puts(w)).toEqual([]);
  expect(el.querySelector('[role="alert"]')?.textContent).toBe(
    "個人が分かることは書けません (メールアドレス)",
  );
});

test("AC-4: 空白だけでは「置く」を押せない", async () => {
  setup();
  const el = await render();
  await type(input(el), "   ");
  expect((button(form(el), "置く") as HTMLButtonElement).disabled).toBe(true);
});

test("AC-5: サーバーが断ったら、その文を出す (429 など)。入力は残す", async () => {
  const w = setup();
  w.routes.word = () => [429, { error: "少し待ってください" }];
  const el = await render();
  await type(input(el), "もう一回");
  await click(button(form(el), "置く"));
  expect(el.querySelector('[role="alert"]')?.textContent).toBe("少し待ってください");
  expect(input(el).value).toBe("もう一回");
});

test("AC-6: 自分の一言があるときだけ「ひとことを消す」。押すと DELETE /api/word で、吹き出しは「こんばんは」", async () => {
  const w = setup();
  const el = await render();
  expect(button(el, "ひとことを消す")).toBeUndefined();
  await type(input(el), "眠れない");
  await click(button(form(el), "置く"));
  await click(button(el, "ひとことを消す"));
  expect(w.calls.some((c) => c.startsWith("DELETE word"))).toBe(true);
  expect(bubble(el)?.querySelector(".bubble-word")?.textContent).toBe("こんばんは");
});

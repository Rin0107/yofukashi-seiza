// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 開いているあいだは自分の星を灯し続け (星は 10 分見ていなければ消える)、空を新しくする。
import { afterEach, expect, test } from "vitest";
import { advance, MIN, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

const count = (w: { calls: string[] }, p: string) => w.calls.filter((c) => c.startsWith(p)).length;

test("AC-1: hello は 2 分おき、sky は 1 分おきに呼ぶ", async () => {
  const w = setup();
  await render();
  expect(count(w, "POST hello")).toBe(1);
  await advance(2 * MIN);
  expect(count(w, "POST hello")).toBe(2);
  expect(count(w, "GET sky")).toBeGreaterThanOrEqual(3);
  await advance(4 * MIN);
  expect(count(w, "POST hello")).toBe(4);
});

test("AC-2: 新しい sky で来た人は空に出て、数も変わる", async () => {
  const w = setup();
  const el = await render();
  w.sky = {
    count: 215,
    stars: [...w.sky.stars, { id: "s-new", region: "中部", word: null, arrivedAt: Date.now() }],
  };
  await advance(MIN);
  expect(star(el, "s-new")).not.toBeNull();
  expect(el.querySelector("header")?.textContent).toContain("215 人が起きています");
});

test("AC-3: sky が失敗しても前の空のまま (消さない)", async () => {
  const w = setup();
  const el = await render();
  w.routes.sky = () => [500, { error: "失敗した" }];
  await advance(MIN);
  expect(star(el, "s-kinki")).not.toBeNull();
  expect(el.querySelector("header")?.textContent).toContain("214 人が起きています");
});

test("AC-4: 最初の hello が失敗したら、もう一度試すボタンと理由を出す", async () => {
  const w = setup();
  w.routes.hello = () => [429, { error: "少し待ってください" }];
  const el = await render();
  expect(el.querySelector('[role="alert"]')?.textContent).toContain("少し待ってください");
  w.routes.hello = () => [200, { id: "me", arrivedAt: Date.now(), region: "関東" }];
  const retry = [...el.querySelectorAll("button")].find((b) => b.textContent?.trim() === "もう一度");
  retry?.click();
  await advance(0);
  expect(star(el, "me")).not.toBeNull();
});

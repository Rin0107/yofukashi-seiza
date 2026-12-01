// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// 最初の hello が断られても (429・503・通信)、押さなくても 1 分後にもう一度灯す。通ったら知らせを消す。
import { afterEach, expect, test, vi } from "vitest";
import { advance, MIN, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

const count = (w: { calls: string[] }, p: string) => w.calls.filter((c) => c.startsWith(p)).length;

test("AC-1: 最初の hello が 429 なら、1 分後に自分でもう一度 hello し、通れば知らせが消えて人数が出る", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.hello = () => [429, { error: "少し待ってください" }];
  const el = await render();
  expect(count(w, "POST hello")).toBe(1);
  w.routes.hello = () => [200, { id: "me", arrivedAt: Date.now(), region: "関東" }];
  await advance(MIN);
  expect(count(w, "POST hello")).toBe(2);
  expect(el.querySelector('[role="alert"]')).toBeNull();
  expect(star(el, "me")).not.toBeNull();
  expect(el.querySelector("header")?.textContent).toContain("214 人が起きています");
});

test("AC-2: 断られ続けても、もう一度試すのは 1 分に 1 回まで", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.hello = () => [503, { error: "空がいっぱい" }];
  await render();
  await advance(MIN / 2);
  expect(count(w, "POST hello")).toBe(1);
  await advance(MIN / 2);
  expect(count(w, "POST hello")).toBe(2);
  await advance(3 * MIN);
  expect(count(w, "POST hello")).toBe(5);
});

test("AC-3: 403 (規約) のときは自分で試し直さない", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.hello = () => [403, { error: "規約に同意していない" }];
  await render();
  await advance(3 * MIN);
  expect(count(w, "POST hello")).toBe(1);
});

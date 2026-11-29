// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// 持ち主の最重要の指定「変えたときはもう一度 (同意をもらう)」: サーバーが「規約に同意していない」(403) と答えたら、同意の画面に戻す。
import { afterEach, expect, test, vi } from "vitest";
import { render, setup, teardown } from "./app-harness";

afterEach(teardown);

test("AC-1: 最初の hello が 403「規約に同意していない」なら、同意の画面 (main.consent) に戻り、チェックは外れている", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.hello = () => [403, { error: "規約に同意していない" }];
  const el = await render();
  expect(el.querySelector("main.consent")).not.toBeNull();
  const box = el.querySelector('input[type="checkbox"]') as HTMLInputElement;
  expect(box.checked).toBe(false);
  expect(el.querySelector('[aria-label="空"]')).toBeNull();
});

test("AC-2: そのとき端末の同意の版は消え (0 か、なし)、選んだ地方は残る", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.hello = () => [403, { error: "規約に同意していない" }];
  await render();
  expect([null, "0"]).toContain(localStorage.getItem("yofukashi-seiza:agreed"));
  expect(localStorage.getItem("yofukashi-seiza:region")).toBe(JSON.stringify("関東"));
});

test("AC-3: ほかの失敗 (500) では同意の画面に戻らない", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.hello = () => [500, { error: "だめ" }];
  const el = await render();
  expect(el.querySelector("main.consent")).toBeNull();
  expect(el.querySelector('[role="alert"]')?.textContent).toContain("だめ");
});

// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 2: 空が読めないと、自分の星も灯らずエラーの文だけになる。体験の核 1「開いた瞬間に自分の星が灯る」は、空が読めなくても守る。
import { afterEach, expect, test, vi } from "vitest";
import { bubble, button, click, render, setup, star, teardown, type Handler } from "./app-harness";

afterEach(teardown);

test("AC-1: sky が失敗しても、自分の星 (data-self) と「わたし」の吹き出しが出る。ほかの星は出ない", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.sky = () => [500, { error: "だめ" }];
  const el = await render();
  expect(star(el, "me")?.hasAttribute("data-self")).toBe(true);
  expect(el.querySelectorAll("[data-star]").length).toBe(1);
  expect(bubble(el)?.querySelector(".bubble-meta")?.textContent).toContain("わたし");
  expect(bubble(el)?.querySelector(".bubble-word")?.textContent).toBe("こんばんは");
});

test("AC-2: そのときも「空を読めなかった」と「もう一度読む」は出て、人数は出さない。読めたら人数とほかの星が出る", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  const sky = w.routes.sky as Handler;
  w.routes.sky = () => [500, { error: "だめ" }];
  const el = await render();
  const header = el.querySelector("header") as HTMLElement;
  expect(header.querySelector('[role="alert"]')?.textContent).toContain("空を読めなかった");
  expect(header.textContent).not.toContain("人起きてる");
  w.routes.sky = sky;
  await click(button(el, "もう一度読む"));
  expect(header.textContent).toContain("214 人が起きています");
  expect(star(el, "s-kinki")).not.toBeNull();
});

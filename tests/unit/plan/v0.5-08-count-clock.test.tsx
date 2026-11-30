// @vitest-environment happy-dom
// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: 人数が「今 3 人起きてる」の小さな 1 行で、日時がない。
// 見本 (案 D): 左に大きな数字 (.count) と小さな「人が起きています」(昼「人がいます」)、右に日時「11月27日 2:14」(.clock)。
import { afterEach, expect, test } from "vitest";
import { render, setup, teardown } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

const NOON = Date.UTC(2026, 10, 28, 3, 0); // 日本時間 12:00
const header = (el: Element) => el.querySelector("header.sky-header") as HTMLElement;

test("AC-1: 夜は、大きな数字 (.count) と小さな「人が起きています」", async () => {
  setup();
  const el = await render();
  const h = header(el);
  expect(h.querySelector(".count")?.textContent).toBe("214");
  expect(h.querySelector(".count-label")?.textContent).toBe("人が起きています");
  expect(h.textContent).toContain("214 人が起きています");
  expect(h.textContent).not.toContain("今 214");
});

test("AC-2: 昼は「人がいます」", async () => {
  setup({ at: NOON });
  const el = await render();
  expect(header(el).querySelector(".count-label")?.textContent).toBe("人がいます");
  expect(header(el).textContent).toContain("214 人がいます");
});

test('AC-3: 右に日時 (<time class="clock">「<月>月<日>日 <時>:<分>」、datetime つき)', async () => {
  setup();
  const el = await render();
  const t = header(el).querySelector("time.clock") as HTMLTimeElement | null;
  expect(t).not.toBeNull();
  expect(t?.textContent).toMatch(/^\d{1,2}月\d{1,2}日 \d{1,2}:\d{2}$/);
  expect(t?.getAttribute("datetime")).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/);
});

test("AC-4: 数字は大きく太く、ことばと日時は小さく淡い (見本の字の段)", () => {
  expect(prop(rule(".count"), "font-size")).toBe("24px");
  expect(prop(rule(".count"), "font-weight")).toBe("700");
  for (const sel of [".count-label", ".clock"]) {
    expect(prop(rule(sel), "font-size"), sel).toBe("11px");
    expect(prop(rule(sel), "color"), sel).toBe("var(--muted)");
  }
  for (const sel of ['[data-sky="day"] .count-label', '[data-sky="day"] .clock'])
    expect(prop(rule(sel), "color"), sel).toBe("var(--day-muted)");
});

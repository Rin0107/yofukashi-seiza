// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 持ち主:「ここが変に改行されないように幅とかフォントとかもろもろいい感じにデザインして」。
// 地方と時間の行は 1 行で、⋯ はその行の右端。一言は行の長さをそろえて折り返す。一言のない「こんばんは」は淡く小さめ。
import { readFileSync } from "node:fs";
import { afterEach, expect, test } from "vitest";
import { bubble, click, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

const css = () => readFileSync("src/style.css", "utf8").replace(/\s+/g, " ");
const rule = (sel: string) => {
  const m = css().match(new RegExp(`${sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`));
  return m?.[1] ?? "";
};

test("AC-1: .bubble-meta は 1 行 (white-space: nowrap) で、横に並べる (display: flex)。⋯ (その他) は最後の子", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  const m = bubble(el)?.querySelector(".bubble-meta") as HTMLElement;
  expect(m.lastElementChild?.getAttribute("aria-label")).toBe("その他");
  expect(m.lastElementChild?.textContent?.trim()).toBe("⋯");
  expect(rule(".bubble-meta")).toMatch(/white-space: nowrap/);
  expect(rule(".bubble-meta")).toMatch(/display: flex/);
});

test("AC-2: .bubble-word は text-wrap: balance と line-break: strict。幅は字数に合わせる (width: max-content と max-width)", () => {
  const r = rule(".bubble-word");
  expect(r).toMatch(/text-wrap: balance/);
  expect(r).toMatch(/line-break: strict/);
  expect(r).toMatch(/max-width:/);
  expect(rule(".bubble")).toMatch(/width: max-content/);
});

test("AC-3: 「こんばんは」(.bubble-word.hello) は一言より淡い色・小さめの字", () => {
  const r = rule(".bubble-word.hello");
  expect(r).toMatch(/opacity: 0\.\d+/);
  expect(r).toMatch(/font-size: 0\.\d+em/);
});

test("AC-4: 自分の吹き出しには ⋯ を出さない (自分の星は非表示にできない)", async () => {
  setup();
  const el = await render();
  expect(bubble(el)?.querySelector('[aria-label="その他"]')).toBeNull();
});

test("AC-5: 外からフォントを読まない (Google Fonts など)", () => {
  expect(readFileSync("src/style.css", "utf8")).not.toMatch(/@import|fonts\.googleapis|url\(\s*["']?https?:/);
  expect(readFileSync("index.html", "utf8")).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
});

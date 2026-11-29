// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 持ち主:「昼間バージョンも」「昼間は雲にしよう。雲の大きさ、雲の白さで同じように表現」。昼の数の言葉は「人がいます」。
import { readFileSync } from "node:fs";
import { afterEach, expect, test } from "vitest";
import { render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

const NOON = Date.UTC(2026, 10, 28, 3, 0); // 日本時間 12:00

test('AC-1: 夜は <html data-sky="night">、星 (.star)。昼は data-sky="day"、雲 (.cloud)', async () => {
  setup();
  const night = await render();
  expect(document.documentElement.dataset.sky).toBe("night");
  expect(star(night, "s-kinki")?.classList.contains("star")).toBe(true);
  teardown();
  setup({ at: NOON });
  const day = await render();
  expect(document.documentElement.dataset.sky).toBe("day");
  expect(star(day, "s-kinki")?.classList.contains("cloud")).toBe(true);
  expect(star(day, "s-kinki")?.classList.contains("star")).toBe(false);
});

test("AC-2: 昼の数の言葉は「214 人がいます」", async () => {
  setup({ at: NOON });
  const el = await render();
  expect(el.querySelector("header")?.textContent).toContain("214 人がいます");
  expect(el.querySelector("header")?.textContent).not.toContain("起きてる");
});

test("AC-3: theme-color は空の色に合わせる (夜 #0b1026・昼 #6fa8dc)", async () => {
  const meta = document.createElement("meta");
  meta.name = "theme-color";
  document.head.appendChild(meta);
  setup();
  await render();
  expect(meta.content).toBe("#0b1026");
  teardown();
  setup({ at: NOON });
  await render();
  expect(meta.content).toBe("#6fa8dc");
  meta.remove();
});

test("AC-4: 雲は 1 つの形として塗る (重なっても色が変わらない): .cloud は不透明な色で塗り、白さは filter か color で変える。底は平ら", () => {
  const css = readFileSync("src/style.css", "utf8").replace(/\s+/g, " ");
  expect(css).toMatch(/\[data-sky="day"\]/);
  const cloud = css.match(/\.cloud\s*\{([^}]*)\}/)?.[1] ?? "";
  expect(cloud).not.toMatch(/opacity:\s*0?\.\d/);
  expect(cloud).toMatch(/border-radius:[^;]*\/?[^;]*0 0/);
});

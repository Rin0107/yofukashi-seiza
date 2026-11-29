// 計画 v0.2 の受け入れテスト (wk が sha256 で固定する。変えない)
// 体験の核 1「開いた瞬間に自分の星が灯る」: 自分の星だけ、開いたときにふわっと灯る (評価 1 の弱点: 誰かがいると感じる瞬間がない)。
// 動きを減らす設定の人には動かさない。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = () => readFileSync("src/style.css", "utf8");

test("AC-1: @keyframes light-up があり、自分の星 ([data-self]) に animation で付いている", () => {
  const c = css();
  expect(c).toMatch(/@keyframes\s+light-up\s*\{/);
  expect(c).toMatch(/\[data-self\][^{]*\{[^}]*animation[^;}]*light-up/);
});

test("AC-2: 灯る動きは 0.6〜2 秒で、1 回だけ (くり返さない)", () => {
  const m = css().match(/\[data-self\][^{]*\{[^}]*animation\s*:([^;}]*light-up[^;}]*)/);
  expect(m).not.toBeNull();
  const decl = m?.[1] ?? "";
  expect(decl).not.toMatch(/infinite/);
  const s = decl.match(/(\d*\.?\d+)(ms|s)\b/);
  expect(s).not.toBeNull();
  const sec = s ? Number(s[1]) / (s[2] === "ms" ? 1000 : 1) : 0;
  expect(sec).toBeGreaterThanOrEqual(0.6);
  expect(sec).toBeLessThanOrEqual(2);
});

test("AC-3: prefers-reduced-motion: reduce では animation: none", () => {
  const c = css();
  const i = c.search(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/);
  expect(i).toBeGreaterThanOrEqual(0);
  expect(c.slice(i, i + 400)).toMatch(/animation\s*:\s*none/);
});

// @vitest-environment happy-dom
// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 の一番の弱点: 開いても「夜空に誰かが灯っている」きらめきを感じにくい。
// 開いたとき、ほかの人の星が少しずつ順に灯る: 星ごとの遅れ --appear (0.15s ずつ、上限 1.5s) と、
// @starting-style の opacity 0 からの transition。動きを減らす設定では transition なし。
import { readFileSync } from "node:fs";
import { afterEach, expect, test } from "vitest";
import { render, setup, star, teardown } from "./app-harness";
import { prop, reducedMotion, rule } from "./css";

afterEach(teardown);

test("AC-1: ほかの人の星に --appear (秒) があり、並びの順に 0.15s ずつ遅い。自分の星にはない", async () => {
  setup();
  const el = await render();
  const others = [...el.querySelectorAll<HTMLElement>(".star:not([data-self])")];
  expect(others.length).toBe(3);
  const ds = others.map((s) => Number.parseFloat(s.style.getPropertyValue("--appear")));
  expect(ds).toEqual([0.15, 0.3, 0.45]);
  expect(star(el, "me")?.style.getPropertyValue("--appear")).toBe("");
});

test("AC-2: .star は opacity の transition で、遅れは --appear。@starting-style で opacity 0 から", () => {
  const t = prop(rule(".star"), "transition") ?? "";
  expect(t).toMatch(/^opacity /);
  expect(t).toContain("var(--appear, 0s)");
  const css = readFileSync("src/style.css", "utf8").replace(/\s+/g, " ");
  expect(css).toMatch(/@starting-style \{ \.star \{ opacity: 0; \} \}/);
});

test("AC-3: 動きを減らす設定では .star の transition は none", () => {
  expect(reducedMotion()).toMatch(/\.star \{[^}]*transition: none/);
});

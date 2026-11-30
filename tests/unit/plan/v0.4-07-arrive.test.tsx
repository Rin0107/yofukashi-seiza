// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// わくわく: 開いているあいだに新しく来た人の星は、ふわっと現れる (data-new と、動きを減らす設定では止める)。
import { readFileSync } from "node:fs";
import { afterEach, expect, test } from "vitest";
import { advance, MIN, render, setup, star, teardown } from "./app-harness";
import { prop, reducedMotion, rule } from "./css";

afterEach(teardown);

test("AC-1: 開いたときの星には data-new が付かない", async () => {
  setup();
  const el = await render();
  expect(el.querySelectorAll("[data-new]").length).toBe(0);
});

test("AC-2: 次の sky で初めて来た星にだけ data-new が付く。その次の sky では外れる", async () => {
  const w = setup();
  const el = await render();
  w.sky = {
    count: 215,
    stars: [...w.sky.stars, { id: "s-new", region: "中部", word: null, arrivedAt: Date.now() }],
  };
  await advance(MIN);
  expect(star(el, "s-new")?.hasAttribute("data-new")).toBe(true);
  expect(star(el, "s-kinki")?.hasAttribute("data-new")).toBe(false);
  expect(star(el, "me")?.hasAttribute("data-new")).toBe(false);
  await advance(MIN);
  expect(star(el, "s-new")?.hasAttribute("data-new")).toBe(false);
});

test("AC-3: src/style.css の .star[data-new] は arrive の動き (1 秒以上)。動きを減らす設定では animation: none", () => {
  const a = prop(rule(".star[data-new]"), "animation") ?? "";
  expect(a).toMatch(/\barrive\b/);
  const sec = /(\d+(?:\.\d+)?)(m?s)\b/.exec(a);
  expect(sec).not.toBeNull();
  const ms = Number(sec?.[1]) * (sec?.[2] === "s" ? 1000 : 1);
  expect(ms).toBeGreaterThanOrEqual(1000);
  expect(readKeyframes()).toBe(true);
  expect(reducedMotion()).toMatch(/\.star\[data-new\][^{]*\{[^}]*animation\s*:\s*none/);
});

function readKeyframes(): boolean {
  return /@keyframes\s+arrive\s*\{/.test(readFileSync("src/style.css", "utf8"));
}

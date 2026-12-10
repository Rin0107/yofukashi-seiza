// @vitest-environment happy-dom
// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 の一番の弱点: 開いても「夜空に誰かが灯っている」きらめきを感じにくい。
// ほかの人の星は、それぞれ違う間合いでゆっくり瞬く (自分の星と、来たばかりで現れる動きの星は除く)。動きを減らす設定では止める。
import { readFileSync } from "node:fs";
import { afterEach, expect, test } from "vitest";
import { render, setup, star, teardown } from "./app-harness";
import { prop, reducedMotion, rule } from "./css";

afterEach(teardown);

const sel = ".star:not([data-self]):not([data-new])";

test("AC-1: ほかの人の星に --twinkle (秒の遅れ、例 -1.3s) があり、星ごとに違う。自分の星にはない", async () => {
  setup();
  const el = await render();
  const ds = ["s-kinki", "s-touhoku", "s-doko"].map((id) =>
    star(el, id)?.style.getPropertyValue("--twinkle"),
  );
  for (const d of ds) expect(d).toMatch(/^-?\d+(\.\d+)?s$/);
  expect(new Set(ds).size).toBe(3);
  expect(star(el, "me")?.style.getPropertyValue("--twinkle")).toBe("");
});

test("AC-2: その星は twinkle の動き (4s 以上でゆっくり、くり返し、遅れは --twinkle)", () => {
  const a = prop(rule(sel), "animation") ?? "";
  expect(a).toMatch(/twinkle/);
  expect(a).toMatch(/infinite/);
  expect(a).toContain("var(--twinkle");
  const s = Number(/(\d+(?:\.\d+)?)s/.exec(a)?.[1]);
  expect(s).toBeGreaterThanOrEqual(4);
  expect(readFileSync("src/style.css", "utf8")).toMatch(/@keyframes twinkle/);
});

test("AC-3: 動きを減らす設定 (prefers-reduced-motion: reduce) では瞬かない", () => {
  const r = reducedMotion();
  expect(r).toContain(sel);
  expect(r).toMatch(/animation:\s*none/);
});

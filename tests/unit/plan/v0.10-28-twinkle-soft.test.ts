// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 の一番の弱点: 夜の星が暗い茶色に見える。瞬き (twinkle) の底で明るさが 55% まで落ち、金色が土の色になるため。
// 瞬きは浅くし、いちばん暗いときも金色に見えるようにする。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("AC-1: 瞬きの底は brightness(0.85)。上は 1 のまま、opacity は使わない", () => {
  const css = readFileSync("src/style.css", "utf8").replace(/\s+/g, " ");
  const k = /@keyframes twinkle \{(.*?\} )\}/.exec(css)?.[1] ?? "";
  expect(k).toMatch(/0%, 100% \{ filter: brightness\(1\); \}/);
  expect(k).toMatch(/50% \{ filter: brightness\(0\.85\); \}/);
  expect(k).not.toContain("opacity");
});

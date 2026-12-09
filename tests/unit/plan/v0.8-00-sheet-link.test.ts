// 計画 v0.8 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 6: 規約とポリシーの運営者のリンク (X のアカウント) が、ブラウザの既定の青 (#0000EE) の下線のまま。紺の地で読みにくい。
// シートの中のリンク (.sheet a) は見本の金色 (var(--gold)) にし、下線は細く控えめにする。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { rule } from "./css";

test("AC-1: .sheet a は金色 (var(--gold)) で、既定の青を使わない", () => {
  const r = rule(".sheet a");
  expect(r).toMatch(/(^|;)\s*color:\s*var\(--gold\)/);
  expect(readFileSync("src/style.css", "utf8")).not.toMatch(/#0000ee/i);
});

test("AC-2: 下線は細く、文字から離す (text-underline-offset と text-decoration-thickness)", () => {
  const r = rule(".sheet a");
  expect(r).toMatch(/text-underline-offset:\s*\d/);
  expect(r).toMatch(/text-decoration-thickness:\s*(1px|0\.\d+em|from-font)/);
});

test("AC-3: 一度開いたあとも金色 (:visited で紫にならない)", () => {
  expect(rule(".sheet a:visited")).toMatch(/color:\s*var\(--gold\)/);
});

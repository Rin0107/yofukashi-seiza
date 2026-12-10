// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 一言のある星の細い輪が見本ほど分からない。
// 輪を星から少し離し (inset -5px)、濃くする (opacity 0.8)。細さ (1px) と金色は同じ。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: .star[data-word]::after は inset -5px・opacity 0.8・1px の金色の円", () => {
  const r = rule(".star[data-word]::after");
  expect(prop(r, "inset")).toBe("-5px");
  expect(prop(r, "opacity")).toBe("0.8");
  expect(prop(r, "border")).toBe("1px solid var(--gold)");
  expect(prop(r, "border-radius")).toBe("50%");
});

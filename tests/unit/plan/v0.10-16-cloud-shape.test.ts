// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 昼の雲が見本よりかなり大きく、底の角がとがった半円。見本は小さく、底は平らで角だけ丸い。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 本体は 36 × 10px の、角の丸い平らな帯", () => {
  const r = rule(".cloud");
  expect(prop(r, "width")).toBe("calc(36px * var(--size))");
  expect(prop(r, "height")).toBe("calc(10px * var(--size))");
  expect(prop(r, "margin")).toBe("calc(-5px * var(--size)) 0 0 calc(-18px * var(--size))");
  expect(prop(r, "border-radius")).toBe("var(--r-pill)");
});
test("AC-2: こぶも同じ割合で小さく", () => {
  expect((prop(rule(".cloud::before"), "box-shadow") ?? "").replace(/\s+/g, " ")).toBe(
    "calc(9px * var(--size)) calc(3px * var(--size)) 0 calc(-2px * var(--size)) var(--cloud-fill)",
  );
});

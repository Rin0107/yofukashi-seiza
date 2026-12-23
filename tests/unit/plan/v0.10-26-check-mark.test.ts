// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 同意のチェックが中の四角だけで、チェックの印に見えにくい。金色の箱に、紺のチェックの印を出す。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

const box = '.consent input[type="checkbox"]';

test("AC-1: 入れると金色の箱に、紺のチェックの印 (::before)", () => {
  const c = rule(`${box}:checked`);
  expect(prop(c, "background")).toBe("var(--gold)");
  expect(prop(c, "box-shadow")).toBeNull();
  const m = rule(`${box}:checked::before`);
  expect(prop(m, "content")).toBe('""');
  expect(prop(m, "border")).toBe("solid var(--on-gold)");
  expect(prop(m, "border-width")).toBe("0 2.5px 2.5px 0");
  expect(prop(m, "transform")).toBe("rotate(45deg)");
});
test("AC-2: 印は箱の真ん中に置く", () => {
  expect(prop(rule(box), "display")).toBe("grid");
  expect(prop(rule(box), "place-items")).toBe("center");
});

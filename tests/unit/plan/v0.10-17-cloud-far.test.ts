// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 遠い雲も 70% 以上白く、距離の差が見本より弱い。見本は雲をまるごと透かす (近い 1・となり 0.79・遠い 0.6 くらい)。
// 雲ぜんぶ (本体とこぶ) を 1 枚として透かすので、重なった所の色は変わらない。青を混ぜないので、下の明るい空でも空より暗くならない。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 雲の地は白のまま、距離は雲ぜんぶの opacity で", () => {
  const r = rule(".cloud");
  expect(prop(r, "--cloud-fill")).toBe("#ffffff");
  expect((prop(r, "opacity") ?? "").replace(/\s+/g, " ")).toBe("calc(0.27 + 0.73 * var(--white, 1))");
});
test("AC-2: 自分の雲はいつも透かさない", () => {
  expect(prop(rule(".cloud[data-self]"), "opacity")).toBe("1");
});

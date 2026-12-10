// 計画 v0.7 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 5 [design]: ⋯ の「非表示」のポップアップが、吹き出しの下 (= 対象の星の上) に出て、星にかぶさって隠す。
// 吹き出しは星の上にあるので、ポップアップは吹き出しの上の外 (⋯ の真上) に出す。一言にも星にもかぶさらない。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: メニューは吹き出しの上の外 (bottom: calc(100% + 6px))。top は書かない", () => {
  const r = rule(".menu");
  expect(prop(r, "position")).toBe("absolute");
  expect(prop(r, "bottom")).toBe("calc(100% + 6px)");
  expect(prop(r, "top")).toBeNull();
  expect(prop(r, "right")).toBe("0");
});

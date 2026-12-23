// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 吹き出しの ⋯ が 18×14px で、指では押しにくい。見た目の行の高さは変えず、押せる所だけを 44px に広げる。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: ⋯ は 44px 四方で、余白で行の高さと右の端を元のままに保つ", () => {
  const r = rule(".bubble-meta .more");
  expect(prop(r, "width")).toBe("44px");
  expect(prop(r, "height")).toBe("44px");
  expect(prop(r, "margin")).toBe("-15px -16px -15px auto");
  expect(prop(r, "padding")).toBe("0");
  expect(prop(r, "font-size")).toBe("14px");
});

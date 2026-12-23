// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 昼の一言のある雲の光の点が、白い雲の上に重なって見えない。見本は雲の右上の外に出す。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 光の点は雲の右上の外 (雲の大きさに合わせて動く)", () => {
  const r = rule(".cloud[data-word]::after");
  expect(prop(r, "right")).toBe("0");
  expect(prop(r, "top")).toBe("calc(-10px * var(--size) - 4px)");
  expect(prop(r, "width")).toBe("4px");
  expect(prop(r, "background")).toBe("#ffffff");
});

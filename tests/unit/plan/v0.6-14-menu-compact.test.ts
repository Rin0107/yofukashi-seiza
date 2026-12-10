// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: ⋯ の非表示のポップアップが見本 (小さな 12px のメニュー) より大きい。
// 字は 12px (0.75rem)、行の高さは押しやすさを残して 36px (2.25rem) にする。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: メニューの項目は 0.75rem の字、高さ 2.25rem、横の余白 10px", () => {
  const r = rule('.menu [role="menuitem"]');
  expect(prop(r, "font-size")).toBe("0.75rem");
  expect(prop(r, "min-height")).toBe("2.25rem");
  expect(prop(r, "padding")).toBe("0 10px");
  expect(prop(r, "min-width")).toBe("5em");
});

test("AC-2: メニューの枠は見本どおり min-width 80px・padding 4px のまま", () => {
  expect(prop(rule(".menu"), "min-width")).toBe("80px");
  expect(prop(rule(".menu"), "padding")).toBe("4px");
});

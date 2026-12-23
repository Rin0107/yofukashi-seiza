// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 昼の見出しのことばと日時の字が薄く、読みにくい (コントラスト 2.0)。
// 見本の紺 (#2E4A75) の調子のまま、空の上の色 (--day-top) の上で 4.5 以上になる濃さにする。
import { expect, test } from "vitest";
import { contrast, prop, rule } from "./css";

test("AC-1: --day-sub は空の上の色の上で 4.5 以上", () => {
  const sub = prop(rule(":root"), "--day-sub") ?? "";
  expect(sub).toMatch(/^#[0-9a-f]{6}$/);
  expect(contrast(sub, "#6f9dd3")).toBeGreaterThanOrEqual(4.5);
  expect(sub).not.toBe("#13233d");
});
test("AC-2: 昼のことば・日時・読み込み中の文に使う", () => {
  for (const s of [".count-label", ".clock"])
    expect(prop(rule(`[data-sky="day"] ${s}`), "color"), s).toBe("var(--day-sub)");
});

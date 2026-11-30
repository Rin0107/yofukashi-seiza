// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: 昼の雲が四角い板で、雲の形 (丸い上・平らな底) でない。自分の雲の暖かい色、一言のある雲の光の点もない。
// 見本 (案 D): 雲は丸いこぶを重ねた 1 つの形 (重なりで色が変わらない = 不透明で同じ地)。自分の雲はほんのり暖かい色と光。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 雲の本体は底の平らな帯 (下の角は 0)", () => {
  const r = rule(".cloud");
  expect(prop(r, "border-radius")).toBe("999px 999px 0 0");
  expect(prop(r, "opacity")).toBeNull();
});

test("AC-2: 上のこぶ (::before) は本体と同じ地 (background: inherit) の丸で、押せない", () => {
  const b = rule(".cloud::before");
  expect(prop(b, "content")).toBe('""');
  expect(prop(b, "position")).toBe("absolute");
  expect(prop(b, "border-radius")).toBe("50%");
  expect(prop(b, "background")).toBe("inherit");
  expect(prop(b, "pointer-events")).toBe("none");
  expect(prop(b, "bottom")).toBe("40%");
});

test("AC-3: 自分の雲は暖かい色 (--cloud-self) とほんのりした光 (--cloud-self-glow)", () => {
  const r = rule(".cloud[data-self]");
  expect(prop(r, "background")).toBe("var(--cloud-self)");
  expect(prop(r, "box-shadow")).toBe("0 0 10px var(--cloud-self-glow)");
});

test("AC-4: 一言のある雲の光の点 (::after) は白く光る (見本)", () => {
  const r = rule(".cloud[data-word]::after");
  expect(prop(r, "background")).toBe("#ffffff");
  expect(prop(r, "box-shadow")).toBe("0 0 4px 1px rgba(255, 255, 255, 0.9)");
});

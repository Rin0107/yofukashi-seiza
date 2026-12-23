// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 星の芯が見本より大きく (来たばかりで 14px、見本は約 7px)、光の点より丸いボタンに見える。
// 芯を 8px にし、見本の「芯の 2.8 倍の淡い光の円」(--gold-halo) を足す。押しやすさは近くのタップ (24px) が守る。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

const sp = (v: string | null) => (v ?? "").replace(/\s+/g, " ");

test("AC-1: 芯は 8px × --size で、真ん中に置く", () => {
  const r = rule(".star");
  expect(prop(r, "width")).toBe("calc(8px * var(--size))");
  expect(prop(r, "height")).toBe("calc(8px * var(--size))");
  expect(prop(r, "margin")).toBe("calc(-4px * var(--size)) 0 0 calc(-4px * var(--size))");
});
test("AC-2: 光は、にじみと淡い光の円の 2 つ", () => {
  expect(prop(rule(":root"), "--gold-halo")).toBe("rgba(242, 217, 160, 0.14)");
  expect(sp(prop(rule(".star"), "box-shadow"))).toBe(
    "0 0 calc(10px * var(--size)) calc(2px * var(--size)) var(--gold-glow), 0 0 0 calc(7px * var(--size)) var(--gold-halo)",
  );
  expect(sp(prop(rule('.star[data-tier="2"]'), "box-shadow"))).toBe(
    "0 0 calc(6px * var(--size)) var(--gold-glow), 0 0 0 calc(7px * var(--size)) var(--gold-halo)",
  );
});

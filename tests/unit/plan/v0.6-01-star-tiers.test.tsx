// @vitest-environment happy-dom
// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 星がくすんだカーキ色。金色を opacity で薄めて紺に混ぜているため。
// 明るさの 3 段は opacity でなく、data-tier ごとの色と光で: 1 は金色と大きな光、2 は金色と小さな光、3 (遠い) は見本の淡い青灰 (--star-far) で光なし。
import { afterEach, expect, test } from "vitest";
import { render, setup, star, teardown } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

test("AC-1: どの星にも style の opacity がない (明るさは data-tier)", async () => {
  setup();
  const el = await render();
  for (const id of ["me", "s-kinki", "s-touhoku", "s-doko"]) {
    expect(star(el, id)?.style.opacity, id).toBe("");
    expect(star(el, id)?.getAttribute("data-tier"), id).toMatch(/^[123]$/);
  }
});

test("AC-2: .star 自体に opacity はない。:root に --star-far: #9aa3c7", () => {
  expect(prop(rule(".star"), "opacity")).toBeNull();
  expect(prop(rule(":root"), "--star-far")).toBe("#9aa3c7");
});

test('AC-3: となり (data-tier="2") は金色のまま、光は小さく (6px)', () => {
  const r = rule('.star[data-tier="2"]');
  expect(prop(r, "background")).toBeNull();
  expect(prop(r, "box-shadow")).toBe("0 0 calc(6px * var(--size)) var(--gold-glow)");
});

test('AC-4: 遠い (data-tier="3") は --star-far で光なし', () => {
  const r = rule('.star[data-tier="3"]');
  expect(prop(r, "background")).toBe("var(--star-far)");
  expect(prop(r, "box-shadow")).toBe("none");
});

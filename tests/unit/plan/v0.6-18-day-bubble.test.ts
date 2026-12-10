// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 昼、自分の雲と吹き出しが重なって見える (雲は星より背が高いのに、吹き出しの浮かせ方が星と同じ 14px)。
// 昼の吹き出しは雲のこぶの上に出るよう 26px 浮かせる。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test('AC-1: [data-sky="day"] .bubble は translate: -50% calc(-100% - 26px)', () => {
  expect(prop(rule('[data-sky="day"] .bubble'), "translate")).toBe("-50% calc(-100% - 26px)");
});

test("AC-2: 夜の吹き出しは今までどおり 14px", () => {
  expect(prop(rule(".bubble"), "translate")).toBe("-50% calc(-100% - 14px)");
});

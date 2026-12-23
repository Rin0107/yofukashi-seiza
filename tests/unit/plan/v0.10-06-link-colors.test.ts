// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8: つらい一言のときの「話せる場所をさがす」が金色の地に金色の字で読めない (.sheet a が .btn-primary に勝つ)。
// 規約とポリシーの中のリンクは、ブラウザの既定の青のまま (.dialog a の決まりがない)。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: シートの中のボタンの形のリンクは、ボタンの字の色 (開いたあとも)", () => {
  for (const s of [".sheet a.btn-primary", ".sheet a.btn-primary:visited"])
    expect(prop(rule(s), "color"), s).toBe("var(--on-gold)");
  for (const s of [".sheet a.btn-quiet", ".sheet a.btn-quiet:visited"])
    expect(prop(rule(s), "color"), s).toBe("var(--ink)");
});

test("AC-2: 規約とポリシーの中のリンクは金色の細い下線 (開いたあとも)", () => {
  for (const s of [".dialog a", ".dialog a:visited"]) {
    expect(prop(rule(s), "color"), s).toBe("var(--gold)");
    expect(prop(rule(s), "text-decoration-thickness"), s).toBe("1px");
    expect(prop(rule(s), "text-underline-offset"), s).toBe("3px");
  }
});

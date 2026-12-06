// 計画 v0.7 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 5 [design]: 同意の画面のチェックボックスがブラウザ既定の白い四角のままで、丸いチップや金色の部品と合っていない。
// 見本 (案 D) の調子で: 角の丸い淡い枠の四角、入れると金色。焦点は金色の輪。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

const box = '.consent input[type="checkbox"]';

test("AC-1: 既定の見た目を外し、22px の角の丸い淡い枠", () => {
  const r = rule(box);
  expect(prop(r, "appearance")).toBe("none");
  expect(prop(r, "width")).toBe("22px");
  expect(prop(r, "height")).toBe("22px");
  expect(prop(r, "border")).toBe("1.5px solid var(--muted)");
  expect(prop(r, "border-radius")).toBe("6px");
  expect(prop(r, "background")).toBe("transparent");
});

test("AC-2: 入れると金色 (中に夜の色の余白)", () => {
  const r = rule(`${box}:checked`);
  expect(prop(r, "background")).toBe("var(--gold)");
  expect(prop(r, "border-color")).toBe("var(--gold)");
  expect(prop(r, "box-shadow")).toBe("inset 0 0 0 4px var(--night)");
});

test("AC-3: キーボードの焦点は金色の輪", () => {
  expect(prop(rule(`${box}:focus-visible`), "outline")).toBe("2px solid var(--gold)");
});

test("AC-4: 同意の行は 44px の高さで、箱と文が縦の真ん中でそろう", () => {
  const r = rule(".consent .agree");
  expect(prop(r, "display")).toBe("flex");
  expect(prop(r, "align-items")).toBe("center");
  expect(prop(r, "min-height")).toBe("2.75rem");
});

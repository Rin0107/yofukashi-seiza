// 計画 v0.7 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 5 [design]: 一言を送ったあと、入力欄に見本にないオレンジの太いフォーカスの輪が残る。
// ブラウザ既定の輪をやめ、焦点は枠の色 (夜は金色、昼は昼の濃い青) で示す (焦点は見えなくしない)。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 夜は、焦点で既定の輪を出さず、枠が金色", () => {
  const r = rule(".word-form input:focus");
  expect(prop(r, "outline")).toBe("none");
  expect(prop(r, "border-color")).toBe("var(--gold)");
});

test("AC-2: 昼は、枠が昼の濃い青", () => {
  const r = rule('[data-sky="day"] .word-form input:focus');
  expect(prop(r, "border-color")).toBe("var(--day-accent)");
});

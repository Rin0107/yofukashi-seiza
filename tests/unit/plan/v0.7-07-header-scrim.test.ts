// 計画 v0.7 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 5 [design]: 星が見出し (人数・日時・⚙) の下に重なって描かれ、数字が読みにくい。
// 見出しの後ろに、空の上の色から透明へのぼかし (scrim) を敷く。昼は昼の空の上の色。押す操作は空に通す。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 夜は --sky-top から透明へ、上から下のぼかし。下に 24px の余白", () => {
  const r = rule(".sky-header");
  expect(prop(r, "background")).toBe("linear-gradient(180deg, var(--sky-top) 55%, transparent)");
  expect(prop(r, "padding-bottom")).toBe("24px");
  expect(prop(r, "pointer-events")).toBe("none");
});

test("AC-2: 見出しの中のボタン (⚙・もう一度) は押せる", () => {
  expect(prop(rule(".sky-header button"), "pointer-events")).toBe("auto");
});

test("AC-3: 昼は --day-top から透明へ", () => {
  expect(prop(rule('[data-sky="day"] .sky-header'), "background")).toBe(
    "linear-gradient(180deg, var(--day-top) 55%, transparent)",
  );
});

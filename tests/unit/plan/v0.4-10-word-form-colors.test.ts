// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// 一言の欄は、夜の空でも昼の空でも読める (文字と地のコントラスト比 4.5 以上。色は #rrggbb で書く)。
import { expect, test } from "vitest";
import { contrast, prop, rule } from "./css";

const hex = (v: string | null) => /#[0-9a-fA-F]{6}\b/.exec(v ?? "")?.[0]?.toLowerCase() ?? null;
function pair(sel: string): [string, string] {
  const r = rule(sel);
  const bg = hex(prop(r, "background") ?? prop(r, "background-color"));
  const fg = hex(prop(r, "color"));
  expect(bg, `${sel} の背景`).not.toBeNull();
  expect(fg, `${sel} の文字`).not.toBeNull();
  return [bg as string, fg as string];
}

test("AC-1: 夜: .word-form input と .word-form button の文字と地が 4.5 以上", () => {
  for (const sel of [".word-form input", ".word-form button"])
    expect(contrast(...pair(sel)), sel).toBeGreaterThanOrEqual(4.5);
});

test('AC-2: 昼: [data-sky="day"] .word-form input と button も 4.5 以上', () => {
  for (const sel of ['[data-sky="day"] .word-form input', '[data-sky="day"] .word-form button'])
    expect(contrast(...pair(sel)), sel).toBeGreaterThanOrEqual(4.5);
});

test("AC-3: 字数 (.word-count) は夜の地 #0b1026 の上で 4.5 以上", () => {
  const fg = hex(prop(rule(".word-count"), "color"));
  expect(fg).not.toBeNull();
  expect(contrast(fg as string, "#0b1026")).toBeGreaterThanOrEqual(4.5);
});

// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 2: 同意の画面は白い背景にブラウザの初期のボタンのままで、夜空の雰囲気がない。案 D の夜の色 (#0b1026 と #fff8e1) にする。
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";
import { contrast, prop, rule } from "./css";

afterEach(teardown);

const hex = (v: string | null) => /#[0-9a-fA-F]{6}\b/.exec(v ?? "")?.[0]?.toLowerCase() ?? null;

test("AC-1: .consent は画面いっぱいの夜の色 (背景 #0b1026・文字 #fff8e1)", () => {
  const r = rule(".consent");
  expect(hex(prop(r, "background") ?? prop(r, "background-color"))).toBe("#0b1026");
  expect(hex(prop(r, "color"))).toBe("#fff8e1");
  expect(prop(r, "min-height")).toMatch(/100(dvh|vh|svh)/);
});

test("AC-2: 「はじめる」は class=start で、.consent .start は角の丸い、読める色のボタン (コントラスト比 4.5 以上)", async () => {
  setup({ agreed: false });
  const el = await render();
  expect(button(el, "はじめる")?.classList.contains("start")).toBe(true);
  const r = rule(".consent .start");
  const bg = hex(prop(r, "background") ?? prop(r, "background-color"));
  const fg = hex(prop(r, "color"));
  expect(bg).not.toBeNull();
  expect(fg).not.toBeNull();
  expect(contrast(bg as string, fg as string)).toBeGreaterThanOrEqual(4.5);
  expect(prop(r, "border-radius")).not.toBeNull();
  expect(prop(r, "border")).toMatch(/^(0|none)/);
});

test("AC-3: 規約・ポリシーの画面 (.dialog) も夜の色 (Canvas の白でない)", async () => {
  const r = rule(".dialog");
  expect(hex(prop(r, "background") ?? prop(r, "background-color"))).toBe("#0b1026");
  expect(hex(prop(r, "color"))).toBe("#fff8e1");
  setup({ agreed: false });
  const el = await render();
  await click(button(el, "利用規約"));
  expect(dialog("利用規約")?.classList.contains("dialog")).toBe(true);
});

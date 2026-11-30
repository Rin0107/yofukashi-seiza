// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// 設定のシートと、規約・ポリシーの画面は、開くと中に焦点が移り、Esc で閉じて、開いたボタンに焦点が戻る (キーボード・読み上げでも迷わない)。
import { act } from "react";
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, settle, setup, teardown } from "./app-harness";

afterEach(teardown);

async function escape() {
  await act(async () => {
    (document.activeElement ?? document.body).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
  });
  await settle();
}

test("AC-1: 設定を開くと焦点がシートの中に移り、Esc で閉じて ⚙ に焦点が戻る", async () => {
  setup();
  const el = await render();
  const gear = button(el, "設定") as HTMLButtonElement;
  await click(gear);
  const sheet = dialog("設定") as HTMLElement;
  expect(sheet).not.toBeNull();
  expect(sheet.contains(document.activeElement)).toBe(true);
  await escape();
  expect(dialog("設定")).toBeNull();
  expect(document.activeElement).toBe(gear);
});

test("AC-2: 設定の上の利用規約は、Esc で規約だけが閉じる (設定は残る)", async () => {
  setup();
  const el = await render();
  await click(button(el, "設定"));
  await click(button(dialog("設定") as Element, "利用規約"));
  expect((dialog("利用規約") as HTMLElement).contains(document.activeElement)).toBe(true);
  await escape();
  expect(dialog("利用規約")).toBeNull();
  expect(dialog("設定")).not.toBeNull();
});

test("AC-3: 初めての画面のプライバシーポリシーも、Esc で閉じてボタンに焦点が戻る", async () => {
  setup({ agreed: false });
  const el = await render();
  const open = button(el, "プライバシーポリシー") as HTMLButtonElement;
  await click(open);
  expect(dialog("プライバシーポリシー")).not.toBeNull();
  await escape();
  expect(dialog("プライバシーポリシー")).toBeNull();
  expect(document.activeElement).toBe(open);
});

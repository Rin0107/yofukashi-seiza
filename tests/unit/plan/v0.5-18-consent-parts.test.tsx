// @vitest-environment happy-dom
// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: 同意の画面の「利用規約」「プライバシーポリシー」が下線の素のリンク風。「はじめる」の無効の状態が灰色の板で沈んでいる。
// 規約とポリシーの「閉じる」も、デザインシステムの部品 (.btn-quiet・.btn-primary) にそろえる。
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

test("AC-1: 同意の画面の規約・ポリシーのボタンは .btn-quiet", async () => {
  setup({ agreed: false });
  const el = await render();
  for (const t of ["利用規約", "プライバシーポリシー"]) expect(button(el, t)?.className, t).toBe("btn-quiet");
  expect(rule(".consent-docs button")).toBe("");
});

test("AC-2: 「はじめる」の押せないときは、沈んだ板でなく、淡い枠の透けたボタン", () => {
  const r = rule(".consent .start:disabled");
  expect(prop(r, "opacity")).toBe("1");
  expect(prop(r, "background")).toBe("transparent");
  expect(prop(r, "color")).toBe("var(--muted)");
  expect(prop(r, "border")).toBe("1px solid var(--glass-line)");
});

test("AC-3: 規約・ポリシーの「閉じる」は .btn-primary", async () => {
  setup({ agreed: false });
  const el = await render();
  await click(button(el, "利用規約"));
  expect(button(dialog("利用規約") as Element, "閉じる")?.className).toBe("btn-primary");
  expect(rule(".dialog button")).toBe("");
});

test("AC-4: 同意の画面の題は見出しの字で、行間は 1.8 (見本の本文)", () => {
  expect(prop(rule(".consent"), "line-height")).toBe("1.8");
  expect(prop(rule(".consent h1"), "font-size")).toBe("28px");
});

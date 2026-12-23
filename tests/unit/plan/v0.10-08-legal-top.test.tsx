// @vitest-environment happy-dom
// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8: 規約・ポリシーを開くと、いちばん下の「閉じる」に焦点が移って末尾から表示され、題が見えない。
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

for (const name of ["利用規約", "プライバシーポリシー"])
  test(`AC-1: ${name}を開くと、焦点は題 (h2) に置く (読み始めが上)`, async () => {
    setup({ agreed: false });
    const el = await render();
    await click(button(el, name));
    const h = dialog(name)?.querySelector("h2") as HTMLElement;
    expect(document.activeElement).toBe(h);
    expect(h.getAttribute("tabindex")).toBe("-1");
  });

test("AC-2: 題には焦点の輪を出さない (押せるものに見せない)", () => {
  expect(prop(rule(".dialog h2:focus"), "outline")).toBe("none");
});

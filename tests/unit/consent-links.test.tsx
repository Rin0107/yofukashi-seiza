// @vitest-environment happy-dom
// 同意の画面の規約・ポリシーは、同意の文の中のリンク (持ち主の決定 2026-12-31)。
// 地方のチップと同じ丸い形をやめ、文の中の金色の下線にする。押すと今までどおり LegalDialog で開き、チップは切り替えない。
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./plan/app-harness";
import { prop, rule } from "./plan/css";

afterEach(teardown);

test("規約とポリシーは同意の文の中にあり、ほかに並べたボタンはない", async () => {
  setup({ agreed: false });
  const el = await render();
  const agree = el.querySelector("label.agree") as HTMLLabelElement;
  expect(agree.textContent?.trim()).toBe("利用規約とプライバシーポリシーに同意する");
  for (const t of ["利用規約", "プライバシーポリシー"]) {
    const b = button(el, t) as HTMLButtonElement;
    expect(agree.contains(b), t).toBe(true);
    expect(b.type, t).toBe("button");
  }
  expect(el.querySelectorAll("button").length).toBe(3); // 規約・ポリシー・はじめる
  expect(el.querySelector(".consent-docs")).toBeNull();
});

test("リンクを押すと規約が開き、同意のチェックは入らない。閉じるとリンクに焦点が戻る", async () => {
  setup({ agreed: false });
  const el = await render();
  const box = el.querySelector('input[type="checkbox"]') as HTMLInputElement;
  for (const t of ["利用規約", "プライバシーポリシー"]) {
    const b = button(el, t) as HTMLButtonElement;
    await click(b);
    const d = dialog(t) as Element;
    expect(d, t).not.toBeNull();
    expect(box.checked, t).toBe(false);
    await click(button(d, "閉じる"));
    expect(dialog(t), t).toBeNull();
    expect(document.activeElement, t).toBe(b);
  }
  expect((button(el, "はじめる") as HTMLButtonElement).disabled).toBe(true);
});

test("見た目は丸い枠でなく、金色の下線の文字", () => {
  const r = rule(".consent .agree .btn-quiet");
  expect(prop(r, "border")).toBe("0");
  expect(prop(r, "padding")).toBe("0");
  expect(prop(r, "background")).toBe("transparent");
  expect(prop(r, "color")).toBe("var(--gold)");
  expect(prop(r, "text-decoration")).toBe("underline");
  expect(prop(rule(".consent .agree .btn-quiet:focus-visible"), "outline")).toBe("2px solid var(--gold)");
});

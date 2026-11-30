// @vitest-environment happy-dom
// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [security]: ポリシーは「選んだ地方は端末の中だけに置き、送りません」と書くが、実際は hello で送り stars に置いている。
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";

afterEach(teardown);

async function privacy() {
  setup({ agreed: false });
  const el = await render();
  await click(button(el, "プライバシーポリシー"));
  return dialog("プライバシーポリシー")?.textContent ?? "";
}

test("AC-1: 地方は端末の中だけ、とは書かない", async () => {
  const t = await privacy();
  expect(t).not.toContain("同意・選んだ地方・非表示にした星は、この端末の中だけに置き、送りません。");
  expect(t).not.toMatch(/選んだ地方[^。]*送りません/);
});

test("AC-2: 地方は星を灯すときに送り、星と一緒に置いて 10 分で消える、と書く", async () => {
  const t = await privacy();
  expect(t).toContain("選んだ地方は、星を灯すときに送り、星と一緒に置きます (星が消えると一緒に消えます)。");
});

test("AC-3: 端末の中だけに置くのは、同意と非表示にした星。合言葉は灯すときだけ送る", async () => {
  const t = await privacy();
  expect(t).toContain("同意と非表示にした星は、この端末の中だけに置き、送りません。");
  expect(t).toContain("合言葉もこの端末に置き、星を灯すときだけ送ります。");
});

test("AC-4: ログインも Cookie もない、と書く", async () => {
  const t = await privacy();
  expect(t).toContain("ログインはなく、Cookie も使いません。");
});

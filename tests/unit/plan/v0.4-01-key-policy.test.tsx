// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// [security] 評価 2: ポリシーは「合言葉そのものは送りません」と書くが、画面は POST /api/hello で合言葉を送っている。
// 書いてあることと、していることを合わせる (送るのは星を灯すときだけ。サーバーは SHA-256 にした値だけを残す)。
import { afterEach, beforeEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";

beforeEach(() => setup({ agreed: false }));
afterEach(teardown);

async function privacy(): Promise<string> {
  const el = await render();
  await click(button(el, "プライバシーポリシー"));
  return dialog("プライバシーポリシー")?.textContent ?? "";
}

test("AC-1: 「合言葉そのものは送りません」「合言葉…は送りません」と書かない", async () => {
  const text = await privacy();
  expect(text).not.toContain("合言葉そのものは送りません");
  expect(text).not.toMatch(/合言葉[^。]*送りません/);
});

test("AC-2: 合言葉は星を灯すときに送り、サーバーは SHA-256 にした値だけを残すと書く", async () => {
  const text = await privacy();
  expect(text).toContain(
    "端末の合言葉 (星を灯すときに送ります。サーバーは SHA-256 にした値だけを残し、合言葉そのものは残しません)",
  );
});

test("AC-3: 「この端末の中だけ」は、同意・選んだ地方・非表示にした星で、合言葉は端末に置いて灯すときだけ送る", async () => {
  const text = await privacy();
  expect(text).toContain("同意・選んだ地方・非表示にした星は、この端末の中だけに置き、送りません。");
  expect(text).toContain("合言葉もこの端末に置き、星を灯すときだけ送ります。");
});

// @vitest-environment happy-dom
// 計画 v0.7 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 5: ポリシーの「集めるもの」に、最後に開いていた時刻 (stars.seen_at) と、送った回数の記録 (star_actions) が書かれていない。
// 実際に置いているものを全部書く (集め方は変えない)。
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";

afterEach(teardown);

async function privacy() {
  setup({ agreed: false });
  const el = await render();
  await click(button(el, "プライバシーポリシー"));
  return dialog("プライバシーポリシー");
}

test("AC-1: 集めるものに、最後に開いていた時刻がある", async () => {
  const d = await privacy();
  const items = [...(d?.querySelectorAll("li") ?? [])].map((l) => l.textContent ?? "");
  expect(items).toContain("最後に開いていた時刻 (10 分開いていない星を消すため)");
});

test("AC-2: 集めるものに、送った回数の記録 (合言葉の SHA-256・何をしたか・時刻) がある", async () => {
  const d = await privacy();
  const items = [...(d?.querySelectorAll("li") ?? [])].map((l) => (l.textContent ?? "").replace(/\s+/g, " "));
  expect(items).toContain(
    "送った回数の記録 (合言葉の SHA-256・星を灯したか一言を置いたか・その時刻。送る回数の上限のためだけに使います)",
  );
});

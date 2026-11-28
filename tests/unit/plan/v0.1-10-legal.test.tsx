// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 持ち主の最重要の指定: 利用規約とプライバシーポリシーを画面からいつでも読める (src/Legal.tsx)。
import { afterEach, beforeEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";

beforeEach(() => setup({ agreed: false }));
afterEach(teardown);

test("AC-1: 初めての画面に「利用規約」「プライバシーポリシー」があり、押すと読める。「閉じる」で戻る", async () => {
  const el = await render();
  await click(button(el, "利用規約"));
  const terms = dialog("利用規約");
  expect(terms).not.toBeNull();
  expect(terms?.querySelector("h2")?.textContent).toBe("利用規約");
  await click(button(terms as Element, "閉じる"));
  expect(dialog("利用規約")).toBeNull();
  await click(button(el, "プライバシーポリシー"));
  expect(dialog("プライバシーポリシー")?.querySelector("h2")?.textContent).toBe("プライバシーポリシー");
});

test("AC-2: 利用規約に、書いてはいけないこと・運営ができること・免責・使える年齢・変えるときの知らせ方がある", async () => {
  const el = await render();
  await click(button(el, "利用規約"));
  const text = dialog("利用規約")?.textContent ?? "";
  for (const word of [
    "書いてはいけないこと",
    "名前",
    "住所",
    "電話番号",
    "メールアドレス",
    "学校",
    "勤め先",
    "SNS の ID",
    "誹謗中傷",
    "違法",
    "宣伝",
    "非表示",
    "削除",
    "利用の停止",
    "免責",
    "18 歳以上",
    "規約を変えるとき",
  ])
    expect(text, word).toContain(word);
});

test("AC-3: プライバシーポリシーに、集めるもの・集めないもの・使い道・置く場所・残す期間・第三者・問い合わせがある", async () => {
  const el = await render();
  await click(button(el, "プライバシーポリシー"));
  const text = dialog("プライバシーポリシー")?.textContent ?? "";
  for (const word of [
    "集めるもの",
    "集めないもの",
    "使い道",
    "Cloudflare",
    "残す期間",
    "10 分",
    "3 時間",
    "第三者に渡しません",
    "問い合わせ",
    "IP アドレス",
    "位置",
    "選んだ地方",
    "合言葉",
    "SHA-256",
    "この端末の中だけ",
  ])
    expect(text, word).toContain(word);
});

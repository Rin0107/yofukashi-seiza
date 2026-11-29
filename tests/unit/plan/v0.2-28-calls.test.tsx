// @vitest-environment happy-dom
// 計画 v0.2 の受け入れテスト (wk が sha256 で固定する。変えない)
// ログインなし: 画面がサーバーに聞くのは hello と sky だけ (評価 1: 開くたびに /api/me の 401 が出ていた)。
import { afterEach, expect, test } from "vitest";
import { advance, render, setup, teardown } from "./app-harness";

afterEach(teardown);

const paths = (calls: string[]) => [...new Set(calls.map((c) => c.split(" ")[1]))].sort();

test("AC-1: 同意済みで開いて 3 分たつまでに呼ぶのは hello と sky だけ", async () => {
  const w = setup();
  await render();
  await advance(3 * 60_000);
  expect(paths(w.calls)).toEqual(["hello", "sky"]);
});

test("AC-2: 初めての人 (同意の前) はサーバーに何も聞かない", async () => {
  const w = setup({ agreed: false });
  await render();
  await advance(60_000);
  expect(w.calls).toEqual([]);
});

// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 の一番の弱点: 遠い地方と「どこか」の人の星が、光のない灰色の丸。その星しかいない夜は、誰かが灯っている温かさがない。
// 見本 (案 D) と同じく、遠い星も金色を淡くした色で、まわりに光を持つ。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test('AC-1: 遠い星 (data-tier="3") は淡い金色で、小さな光と光の円がある', () => {
  expect(prop(rule(":root"), "--star-far")).toBe("#d6c193");
  const r = rule('.star[data-tier="3"]');
  expect(prop(r, "background")).toBe("var(--star-far)");
  expect((prop(r, "box-shadow") ?? "").replace(/\s+/g, " ")).toBe(
    "0 0 calc(5px * var(--size)) rgba(242, 217, 160, 0.5), 0 0 0 calc(7px * var(--size)) rgba(242, 217, 160, 0.1)",
  );
});

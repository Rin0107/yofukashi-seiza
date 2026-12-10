// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 空を読めないとき、知らせの文に押されて日時が「12月1 / 日 2:14」と 2 行に折り返す。
// 日時は折り返さず縮まない。知らせの文のほうが縮んで折り返す。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: .clock は折り返さず (nowrap)、縮まない (flex-shrink: 0)", () => {
  expect(prop(rule(".clock"), "white-space")).toBe("nowrap");
  expect(prop(rule(".clock"), "flex-shrink")).toBe("0");
});

test("AC-2: 見出しの知らせ (.sky-header p) は残りの幅で折り返す (flex: 1、min-width: 0)", () => {
  expect(prop(rule(".sky-header p"), "flex")).toBe("1");
  expect(prop(rule(".sky-header p"), "min-width")).toBe("0");
});

// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 失敗の知らせが見出しの中で折り返し、「もう一度」が 1 行目の字のすぐ下に詰まる。
// 文を左、ボタンを右に分け、縦の真ん中でそろえる。文は小さめの字にする。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 知らせは横に並べ、文とボタンの間をあける", () => {
  const r = rule('.sky-header [role="alert"]');
  expect(prop(r, "display")).toBe("flex");
  expect(prop(r, "align-items")).toBe("center");
  expect(prop(r, "gap")).toBe("12px");
  expect(prop(r, "font-size")).toBe("0.8rem");
  expect(prop(r, "line-height")).toBe("1.5");
});
test("AC-2: ボタンは縮まず、字を折り返さない", () => {
  const b = rule('.sky-header [role="alert"] button');
  expect(prop(b, "flex-shrink")).toBe("0");
  expect(prop(b, "white-space")).toBe("nowrap");
  expect(prop(b, "margin-left")).toBeNull();
});

test("AC-3: 知らせが出ているあいだは日時を隠し、文に幅をゆずる (360px で 5 行に折れない)", () => {
  expect(prop(rule('.sky-header:has([role="alert"]) .clock'), "display")).toBe("none");
});

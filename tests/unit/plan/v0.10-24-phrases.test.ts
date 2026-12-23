// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 25 字の一言が「飲んじゃっ/たので」、同意の文が「同意/する」と、語の途中で折り返す。
// 文節で折る (word-break: auto-phrase)。知らないブラウザは normal のまま。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

test("AC-1: 一言は、normal を先に書いてから auto-phrase", () => {
  const r = rule(".bubble-word");
  expect(r.replace(/\s+/g, " ")).toMatch(/word-break: normal; word-break: auto-phrase/);
  expect(prop(r, "text-wrap")).toBe("balance");
  expect(prop(r, "line-break")).toBe("strict");
});
test("AC-2: 同意の画面の説明と同意の文も", () => {
  for (const s of [".consent p", ".consent .agree"]) {
    expect(prop(rule(s), "word-break"), s).toBe("auto-phrase");
    expect(prop(rule(s), "text-wrap"), s).toBe("pretty");
  }
});

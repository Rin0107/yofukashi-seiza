// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [security]: README の「サーバーに置くのは…だけです」に、最後に見た時刻・送った回数の記録・夜ごとの数が抜けている。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const section = () =>
  (readFileSync("README.md", "utf8").split("## データについて")[1] ?? "").split("\n## ")[0] ?? "";

test("AC-1: サーバーに置くものを全部書く", () => {
  for (const s of [
    "SHA-256",
    "星の ID",
    "選んだ地方",
    "一言",
    "来た時刻",
    "最後に見た時刻",
    "一言を置いた時刻",
    "送った回数の記録",
    "夜ごとの数",
  ])
    expect(section(), s).toContain(s);
});

test("AC-2: 消える時間と、消さないものを書く。DATA.md への案内がある", () => {
  for (const s of ["10 分", "3 時間", "1 時間", "夜ごとの数は残します", "[DATA.md](DATA.md)"])
    expect(section(), s).toContain(s);
});

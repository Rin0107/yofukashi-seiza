// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4: e2e (v0.5-11 など) が本番に「眠れない」の一言を置いたまま消さない。テストの星と一言が本物の人として空に並ぶ。
// 一言を置く e2e は、終わったら (成功でも失敗でも) 一言を消す (test.afterEach で DELETE /api/word)。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const file = readFileSync("tests/e2e/v0.5-11-word-clear.spec.ts", "utf8");

test("AC-1: v0.5-11 の e2e に test.afterEach があり、その中で DELETE /api/word を送る", () => {
  const i = file.indexOf("test.afterEach(");
  expect(i).toBeGreaterThanOrEqual(0);
  const body = file.slice(i, i + 800);
  expect(body).toContain('"DELETE"');
  expect(body).toContain("/api/word");
});

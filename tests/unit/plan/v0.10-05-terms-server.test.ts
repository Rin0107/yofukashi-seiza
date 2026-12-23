// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [security]: 古い版の規約に同意しただけの端末からは、サーバーも星と一言を受け取らない。
import { expect, test } from "vitest";
import { TERMS_VERSION } from "../../../src/terms";
import { NOW, world } from "./worker-harness";

test("AC-4: サーバーは古い版 (1) の hello と word を 403 で断り、今の版は通す", async () => {
  const w = world();
  expect((await w.hello(1, "関東", NOW, 1)).status).toBe(403);
  expect((await w.word(1, "眠れない", NOW, 1)).status).toBe(403);
  expect((await w.hello(1, "関東", NOW, TERMS_VERSION)).status).toBe(200);
});

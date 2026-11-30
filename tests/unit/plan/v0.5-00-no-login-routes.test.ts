// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [security]: 使っていないパスキーのログインが本番の Worker に残り、GET /api/me が __Host-sid の Set-Cookie を返す。
// 誰でも登録の道から行を作れる。auth.ts・session.ts は守りの部分なので消さず、Worker の入口 (index.ts) から外す。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { world } from "./worker-harness";

const LOGIN: [string, string][] = [
  ["POST", "auth/register/options"],
  ["POST", "auth/login/options"],
  ["POST", "auth/register/verify"],
  ["POST", "auth/login/verify"],
  ["POST", "auth/logout"],
  ["GET", "me"],
  ["DELETE", "account"],
];

test("AC-1: ログイン・セッション・アカウントの道は全部 404 で、Set-Cookie を返さない", async () => {
  const w = world();
  for (const [m, p] of LOGIN) {
    const r = await w.call(m, p, m === "GET" ? {} : { body: {} });
    expect(r.status, `${m} ${p}`).toBe(404);
    expect(r.headers.get("Set-Cookie"), `${m} ${p}`).toBeNull();
  }
});

test("AC-2: 星の道 (hello・sky・word) は今までどおり通る", async () => {
  const w = world();
  expect((await w.hello(1)).status).toBe(200);
  expect((await w.call("GET", "sky")).status).toBe(200);
  expect((await w.word(1, "眠れない")).status).toBe(200);
});

test("AC-3: Worker の入口は ./auth と ./session を読み込まず、Cookie の名前もない", () => {
  const s = readFileSync("src/worker/index.ts", "utf8");
  expect(s).not.toMatch(/from\s+"\.\/auth"/);
  expect(s).not.toMatch(/from\s+"\.\/session"/);
  expect(s).not.toContain("Set-Cookie");
  expect(s).not.toContain("currentUser");
});

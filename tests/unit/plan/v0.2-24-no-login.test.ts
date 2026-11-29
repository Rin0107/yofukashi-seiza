// 計画 v0.2 の受け入れテスト (wk が sha256 で固定する。変えない)
// ログインなしのアプリなので、雛形のパスキーのログイン・セッション・Cookie をサーバーから外す
// (評価 1: 「はじめる」でパスキー登録に進み、/api/me の 401 が毎回出ていた)。
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { world } from "./worker-harness";

test("AC-1: ログイン・ログアウト・me・アカウント削除の API は 404 で、Cookie を出さない", async () => {
  const w = world();
  for (const [m, p] of [
    ["POST", "auth/register/options"],
    ["POST", "auth/login/options"],
    ["POST", "auth/register/verify"],
    ["POST", "auth/login/verify"],
    ["POST", "auth/logout"],
    ["GET", "me"],
    ["DELETE", "account"],
  ] as const) {
    const r = await w.call(m, p, m === "GET" ? {} : { body: {} });
    expect(r.status, `${m} ${p}`).toBe(404);
    expect(r.headers.get("Set-Cookie"), `${m} ${p}`).toBeNull();
  }
});

test("AC-2: 知らない道は 404。星の API はそのまま使える", async () => {
  const w = world();
  expect((await w.call("GET", "nothing-here")).status).toBe(404);
  const h = await w.hello(1);
  expect(h.status).toBe(200);
  expect(h.headers.get("Set-Cookie")).toBeNull();
});

test("AC-3: ログインとセッションのコードがない", () => {
  expect(existsSync("src/worker/auth.ts")).toBe(false);
  expect(existsSync("src/worker/session.ts")).toBe(false);
  expect(readFileSync("src/worker/index.ts", "utf8")).not.toMatch(/currentUser|Cookie|passkey|auth\//i);
});

test("AC-4: パスキーの依存 (@simplewebauthn) を使わない", () => {
  const p = JSON.parse(readFileSync("package.json", "utf8")) as Record<
    string,
    Record<string, string> | undefined
  >;
  const deps = { ...p.dependencies, ...p.devDependencies };
  expect(Object.keys(deps).filter((d) => d.startsWith("@simplewebauthn"))).toEqual([]);
});

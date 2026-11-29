// 計画 v0.2 の受け入れテスト (wk が sha256 で固定する。変えない)
// ログインをやめたので、雛形のログインの表 (users・passkeys・challenges・logins) と写真の検査を外す
// (migrations/0004_drop_login.sql)。持ち主の許可 (2026-11-28): db.ts・migrations・DATA.md を変えてよい。パスキーのログインは使わない。
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { fakeEnv } from "../fake-d1";

test("AC-1: 表 users・passkeys・challenges・logins がなくなり、stars・star_actions は残る", () => {
  const { d1 } = fakeEnv();
  const tables = (
    d1.rows("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name") as { name: string }[]
  ).map((t) => t.name);
  for (const t of ["users", "passkeys", "challenges", "logins"]) expect(tables, t).not.toContain(t);
  for (const t of ["stars", "star_actions"]) expect(tables, t).toContain(t);
});

test("AC-2: db.ts にログインの名残がない。写真の検査 (photo.ts) もない", () => {
  expect(readFileSync("src/worker/db.ts", "utf8")).not.toMatch(
    /passkey|Passkey|challenge|Challenge|logins|deleteUser|users/,
  );
  expect(existsSync("src/worker/photo.ts")).toBe(false);
});

test("AC-3: DATA.md のサーバーの表にログインの表がない", () => {
  const d = readFileSync("DATA.md", "utf8");
  for (const t of ["`users`", "`passkeys`", "`challenges`", "`logins`"]) expect(d, t).not.toContain(t);
});

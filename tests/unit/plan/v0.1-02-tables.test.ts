// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 星の表 (migrations/0002_stars.sql)。ログインなし: 持ち主の鍵 (端末のランダムな合言葉) は SHA-256 の値だけを持つ。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { fakeEnv } from "../fake-d1";

const cols = (d1: ReturnType<typeof fakeEnv>["d1"], t: string) =>
  (d1.rows(`PRAGMA table_info(${t})`) as { name: string }[]).map((c) => c.name).sort();

test("AC-1: 表 stars・star_actions がこの欄で作られる", () => {
  const { d1 } = fakeEnv();
  expect(cols(d1, "stars")).toEqual(
    ["arrived_at", "id", "owner", "region", "seen_at", "word", "word_at"].sort(),
  );
  expect(cols(d1, "star_actions")).toEqual(["action", "created_at", "owner"]);
});

test("AC-2: 同じ owner の星は 2 つ作れない", () => {
  const { d1 } = fakeEnv();
  d1.db.exec("INSERT INTO stars VALUES ('s1', 'h1', '関東', NULL, NULL, 1, 1)");
  expect(() => d1.db.exec("INSERT INTO stars VALUES ('s2', 'h1', '関東', NULL, NULL, 1, 1)")).toThrow();
});

test("AC-3: DATA.md に新しい表と、残す期間と、IP を持たないことが書かれている", () => {
  const data = readFileSync("DATA.md", "utf8");
  for (const t of ["stars", "star_actions"]) expect(data).toContain(`\`${t}\``);
  expect(data).toContain("SHA-256");
  expect(data).toContain("10 分");
  expect(data).toContain("3 時間");
  expect(data).toContain("IP アドレスは読まない");
});

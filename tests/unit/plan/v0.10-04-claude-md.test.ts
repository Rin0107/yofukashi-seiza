// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [security]: アプリの CLAUDE.md が雛形のまま (パスキー・Cookie・写真・天気)。次に作る人が、ないはずのログインや写真を足しかねない。
import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

const md = () => readFileSync("CLAUDE.md", "utf8");

test("AC-1: 雛形の説明が残っていない", () => {
  expect(md()).not.toMatch(
    /パスキーだけ|パスキーの登録|__Host-sid|写真は端末|天気|Open-Meteo|weather\.ts|shrink\.ts|recommend\.ts|ログインと D1 を持つ|Closes #N/,
  );
});

test("AC-2: 今のアプリの決まりがある", () => {
  for (const s of [
    "ログインなし",
    "Cookie は使わない",
    "SHA-256",
    "DATA.md",
    "src/worker/stars.ts",
    "src/pii.ts",
    "TERMS_VERSION",
    "src/worker/db.ts",
    "wk land",
    "npm run verify",
  ])
    expect(md(), s).toContain(s);
});

test("AC-3: 出てくる src/ のファイルは全部ある", () => {
  const files = [...md().matchAll(/`(src\/[A-Za-z0-9_./-]+\.tsx?)`/g)].map((m) => m[1] as string);
  expect(files.length).toBeGreaterThanOrEqual(6);
  for (const f of files) expect(existsSync(f), f).toBe(true);
});

// 計画 v0.7 の受け入れテスト (wk が sha256 で固定する。変えない)
// 2026-12-01: 開発用の依存 cross-spawn 7.0.6 に critical の advisory (GHSA-ghv9-86vm-4v8m) が出て、
// CI の security (npm audit --audit-level=high) が赤になり、v0.6 の task が 1 件も land できなかった。
// package-lock.json の cross-spawn を、advisory の外の版 (7.0.7 以上) にする。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const lock = JSON.parse(readFileSync("package-lock.json", "utf8")) as {
  packages: Record<string, { version?: string }>;
};
const num = (v: string) => v.split(".").map((p) => Number.parseInt(p, 10));
const atLeast = (v: string, min: string) => {
  const [a, b] = [num(v), num(min)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
};

test("AC-1: lockfile の cross-spawn はどれも 7.0.7 以上", () => {
  const found = Object.entries(lock.packages).filter(([p]) => /(^|\/)node_modules\/cross-spawn$/.test(p));
  expect(found.length).toBeGreaterThan(0);
  for (const [p, v] of found) expect(atLeast(v.version ?? "0.0.0", "7.0.7"), `${p} ${v.version}`).toBe(true);
});

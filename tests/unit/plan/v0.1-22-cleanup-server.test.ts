// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 雛形 (服のアプリ) のサーバーの側を片付ける: 服・コーデの表と API を外す (migrations/0003_drop_clothes.sql)。
// 持ち主の許可 (2026-11-28): db.ts・migrations・DATA.md を変えてよい。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { fakeEnv } from "../fake-d1";
import { world } from "./worker-harness";

test("AC-1: 表 clothes・outfits・outfit_items がなくなり、stars・star_actions は残る", () => {
  const { d1 } = fakeEnv();
  const tables = (
    d1.rows("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name") as { name: string }[]
  ).map((t) => t.name);
  for (const t of ["clothes", "outfits", "outfit_items"]) expect(tables, t).not.toContain(t);
  for (const t of ["stars", "star_actions"]) expect(tables, t).toContain(t);
});

test("AC-2: 服・コーデの API は 404 か 401 (もうない)", async () => {
  const w = world();
  for (const [m, p] of [
    ["GET", "clothes"],
    ["POST", "outfits"],
    ["GET", "export"],
  ] as const)
    expect([401, 404], `${m} ${p}`).toContain((await w.call(m, p, m === "POST" ? { body: {} } : {})).status);
});

test("AC-3: api.ts・db.ts に服・コーデの名残がない。DATA.md の表にもない", () => {
  for (const f of ["src/worker/api.ts", "src/worker/db.ts"])
    expect(readFileSync(f, "utf8"), f).not.toMatch(/clothes|Clothing|outfit|Outfit|warmth/);
  const d = readFileSync("DATA.md", "utf8");
  for (const t of ["`clothes`", "`outfits`", "`outfit_items`"]) expect(d, t).not.toContain(t);
});

import { describe, expect, test } from "vitest";
import { Store } from "../../src/worker/db";
import { fakeEnv } from "./fake-d1";

const NOW = 1_800_000_000_000;

async function setup() {
  const { d1, env } = fakeEnv(true);
  return { d1, s: new Store(env) };
}

test("ログインの表 (雛形のパスキーの名残) はない", async () => {
  const { d1 } = await setup();
  const names = d1
    .rows("SELECT name FROM sqlite_master WHERE type = 'table'")
    .map((r) => (r as { name: string }).name);
  for (const n of ["users", "passkeys", "challenges", "logins"]) expect(names, n).not.toContain(n);
});

describe("星 (stars)", () => {
  test("sky は owner (合言葉の SHA-256) を返さない", async () => {
    const { s } = await setup();
    await s.hello("owner-hash-abc", "star-1", "関東", NOW);
    await s.setWord("owner-hash-abc", "こんばんは", NOW);
    const sky = await s.sky(NOW);
    expect(sky.stars).toEqual([{ id: "star-1", region: "関東", word: "こんばんは", arrivedAt: NOW }]);
    expect(JSON.stringify(sky)).not.toContain("owner-hash-abc");
  });

  test("sky は書かずに、期限の切れた星と一言を外す。掃除は次の hello でする", async () => {
    const { d1, s } = await setup();
    await s.hello("worded", "star-w", "近畿", NOW);
    await s.setWord("worded", "こんばんは", NOW - 181 * 60_000);
    // 11 分前から見ていない星 (hello は掃除するので、表に直接入れる)
    d1.db
      .prepare("INSERT INTO stars VALUES (?, ?, ?, NULL, NULL, ?, ?)")
      .run("star-old", "old", "関東", NOW - 11 * 60_000, NOW - 11 * 60_000);
    const rows = () => d1.rows("SELECT id, word FROM stars ORDER BY id").map((r) => ({ ...r }));
    const before = rows();
    expect(before).toEqual([
      { id: "star-old", word: null },
      { id: "star-w", word: "こんばんは" },
    ]);
    expect(await s.sky(NOW)).toEqual({
      count: 1,
      stars: [{ id: "star-w", region: "近畿", word: null, arrivedAt: NOW }],
    });
    expect(rows()).toEqual(before);
    await s.hello("new", "star-new", "東北", NOW);
    expect(rows()).toEqual([
      { id: "star-new", word: null },
      { id: "star-w", word: null },
    ]);
  });

  test("countActions は since ちょうどの記録を数え、1 ms 前は数えない", async () => {
    const { s } = await setup();
    await s.recordAction("h1", "word", NOW - 1);
    await s.recordAction("h1", "word", NOW);
    expect(await s.countActions("h1", "word", NOW)).toBe(1);
    expect(await s.countActions(null, "word", NOW)).toBe(1);
    expect(await s.countActions("h1", "word", NOW - 1)).toBe(2);
  });
});

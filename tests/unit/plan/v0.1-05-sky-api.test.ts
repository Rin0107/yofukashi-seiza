// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// GET /api/sky: 今起きている人の数と、まばらに散らす星 (体験の核 2)。持ち主を見分ける値 (owner) は出さない。
import { expect, test } from "vitest";
import { key, MIN, NOW, world } from "./worker-harness";

test("AC-1: 数と星 (id・地方・一言・来た時刻) を返す。ログインは要らない。キャッシュさせない", async () => {
  const w = world();
  const a = await w.hello(1, "近畿");
  await w.hello(2, "", NOW + MIN);
  await w.word(1, "レポート終わらない", NOW + MIN);
  const r = await w.call("GET", "sky", { now: NOW + 2 * MIN, origin: null });
  expect(r.status).toBe(200);
  expect(r.headers.get("Cache-Control")).toBe("no-store");
  expect(r.body.count).toBe(2);
  expect(r.body.stars).toEqual([
    { id: a.body.id, region: "近畿", word: "レポート終わらない", arrivedAt: NOW },
    { id: expect.any(String), region: "", word: null, arrivedAt: NOW + MIN },
  ]);
});

test("AC-2: 答えに owner・合言葉・seen_at が入らない", async () => {
  const w = world();
  await w.hello(1);
  const owner = (w.d1.rows("SELECT owner FROM stars") as { owner: string }[])[0]?.owner as string;
  const r = await w.call("GET", "sky");
  expect(r.text).not.toContain(owner);
  expect(r.text).not.toContain(key(1));
  expect(r.text).not.toMatch(/owner|seen/i);
});

test("AC-3: 10 分見ていない星は数えない", async () => {
  const w = world();
  await w.hello(1);
  await w.hello(2, "関東", NOW + 5 * MIN);
  const r = await w.call("GET", "sky", { now: NOW + 11 * MIN });
  expect(r.body.count).toBe(1);
});

test("AC-4: GET 以外の sky は 404", async () => {
  const w = world();
  expect((await w.call("POST", "sky", { body: {} })).status).toBe(404);
});

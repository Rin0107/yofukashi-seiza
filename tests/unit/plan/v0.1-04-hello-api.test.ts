// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// POST /api/hello: ログインなしで自分の星を灯す (体験の核 1)。合言葉はそのまま残さず SHA-256 の値だけ。IP も位置も読まない。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { HOUR, key, MIN, NOW, world } from "./worker-harness";

test("AC-1: 初めての hello は新しい星を返す (id・来た時刻・地方)。ログインの Cookie は要らない", async () => {
  const w = world();
  const r = await w.hello(1, "近畿");
  expect(r.status).toBe(200);
  expect(r.body).toEqual({
    id: expect.stringMatching(/^[A-Za-z0-9_-]{8,64}$/),
    arrivedAt: NOW,
    region: "近畿",
  });
  expect(r.headers.get("Set-Cookie")).toBeNull();
  expect(r.headers.get("Cache-Control")).toBe("no-store");
});

test("AC-2: 同じ合言葉の 2 回目は同じ星。合言葉はそのまま残さず、SHA-256 (16 進 64 字) だけを持つ", async () => {
  const w = world();
  const a = await w.hello(1, "関東");
  const b = await w.hello(1, "東北", NOW + 2 * MIN);
  expect(b.body).toEqual({ id: a.body.id, arrivedAt: NOW, region: "東北" });
  const rows = w.d1.rows("SELECT owner FROM stars") as { owner: string }[];
  expect(rows).toHaveLength(1);
  expect(rows[0]?.owner).toMatch(/^[0-9a-f]{64}$/);
  expect(JSON.stringify(w.d1.rows("SELECT * FROM stars"))).not.toContain(key(1));
  const c = await w.hello(2);
  expect(c.body.id).not.toBe(a.body.id);
});

test("AC-3: 地方は 7 つか、選ばない (空文字 = どこか)。ほかは 400", async () => {
  const w = world();
  expect((await w.hello(1, "")).status).toBe(200);
  expect((await w.hello(2, "九州・沖縄")).status).toBe(200);
  for (const region of ["東京", "<b>関東</b>", "x".repeat(20)])
    expect((await w.hello(3, region)).status, region).toBe(400);
});

test("AC-4: 規約に同意した版 (terms) が今の版でなければ 403", async () => {
  const w = world();
  const r = await w.hello(1, "関東", NOW, 0);
  expect(r.status).toBe(403);
  expect(r.body).toEqual({ error: "規約に同意していない" });
  expect(w.d1.rows("SELECT id FROM stars")).toEqual([]);
});

test("AC-5: 形の違う本文は 400 (合言葉の長さ・文字、JSON でない、余計な大きさ)", async () => {
  const w = world();
  for (const k of ["short", "A".repeat(44), "あ".repeat(43), "A".repeat(42) + "/"])
    expect((await w.call("POST", "hello", { body: { key: k, region: "関東", terms: 1 } })).status, k).toBe(
      400,
    );
  expect((await w.call("POST", "hello", { raw: "{not json" })).status).toBe(400);
  expect(
    (
      await w.call("POST", "hello", {
        body: { key: key(1), region: "関東", terms: 1, pad: "x".repeat(600_000) },
      })
    ).status,
  ).toBe(400);
});

test("AC-6: ほかのサイトからの書き込み (Origin が違う・ない) は 403", async () => {
  const w = world();
  const body = { key: key(1), region: "関東", terms: 1 };
  expect((await w.call("POST", "hello", { body, origin: "https://evil.example" })).status).toBe(403);
  expect((await w.call("POST", "hello", { body, origin: null })).status).toBe(403);
});

test("AC-7: 同じ端末の hello は 1 時間に 120 回まで。超えると 429", async () => {
  const w = world();
  for (let i = 0; i < 120; i++) expect((await w.hello(1, "関東", NOW + i * 1000)).status).toBe(200);
  const r = await w.hello(1, "関東", NOW + 121_000);
  expect(r.status).toBe(429);
  expect(r.body).toEqual({ error: "少し待ってください" });
  expect((await w.hello(2, "関東", NOW + 121_000)).status).toBe(200);
  expect((await w.hello(1, "関東", NOW + HOUR + 1000)).status).toBe(200);
});

test("AC-8: 星の API のファイル src/worker/stars.ts は IP・位置・User-Agent を読まず、ログを出さない", () => {
  const src = readFileSync("src/worker/stars.ts", "utf8");
  expect(src).not.toMatch(
    /cf-connecting-ip|x-forwarded-for|x-real-ip|request\.cf|req\.cf|user-agent|console\./i,
  );
});

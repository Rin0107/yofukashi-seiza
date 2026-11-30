// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// PUT/DELETE /api/word: 一言は 25 字まで・ひとり 1 つ (入れ替わる)。個人が分かる文はサーバーでも止める (持ち主の最重要の指定)。
import { expect, test } from "vitest";
import { HOUR, key, MIN, NOW, world } from "./worker-harness";

const words = (w: ReturnType<typeof world>) => w.d1.rows("SELECT word FROM stars ORDER BY arrived_at");

test("AC-1: 一言を置くと sky に出る。新しく置くと入れ替わる (ひとり 1 つ)", async () => {
  const w = world();
  await w.hello(1);
  expect((await w.word(1, "眠れない")).body).toEqual({ ok: true });
  expect((await w.word(1, "やっぱり起きてる", NOW + MIN)).status).toBe(200);
  expect(words(w)).toEqual([{ word: "やっぱり起きてる" }]);
});

test("AC-2: 前後の空白を落とし、25 字 (絵文字も 1 字) まで。空と 26 字は 400", async () => {
  const w = world();
  await w.hello(1);
  expect((await w.word(1, "  " + "あ".repeat(25) + " ")).status).toBe(200);
  expect(words(w)).toEqual([{ word: "あ".repeat(25) }]);
  expect((await w.word(1, "🌙".repeat(25), NOW + MIN)).status).toBe(200);
  const long = await w.word(1, "あ".repeat(26), NOW + 2 * MIN);
  expect(long.status).toBe(400);
  expect(long.body).toEqual({ error: "ひとことは 25 字まで" });
  expect((await w.word(1, "   ", NOW + 3 * MIN)).status).toBe(400);
  expect((await w.word(1, "改行\nあり", NOW + 4 * MIN)).status).toBe(400);
});

test("AC-3: 個人が分かる文は 400 で、何が見つかったかを返す。残らない", async () => {
  const w = world();
  await w.hello(1);
  const r = await w.word(1, "090-1234-5678 に電話して");
  expect(r.status).toBe(400);
  expect(r.body).toEqual({ error: "個人が分かることは書けません (電話番号)" });
  expect((await w.word(1, "@yoru_taro をフォローして")).body).toEqual({
    error: "個人が分かることは書けません (SNS の ID)",
  });
  expect(words(w)).toEqual([{ word: null }]);
});

test("AC-4: 規約の版が違えば 403。星がなければ 404", async () => {
  const w = world();
  await w.hello(1);
  expect((await w.word(1, "眠れない", NOW, 0)).status).toBe(403);
  const r = await w.word(2, "眠れない");
  expect(r.status).toBe(404);
  expect(r.body).toEqual({ error: "星がない" });
});

test("AC-5: 同じ端末の一言は 1 時間に 10 回まで (429)。ほかの端末は置ける", async () => {
  const w = world();
  await w.hello(1);
  await w.hello(2);
  // 星は 10 分見ていないと消えるので、上限までの 11 回は 5 分の中に収める (2026-11-29 計画 v0.4 で直した)
  for (let i = 0; i < 10; i++)
    expect((await w.word(1, `ひとこと${i}`, NOW + (i * MIN) / 2)).status).toBe(200);
  const r = await w.word(1, "もう一回", NOW + 5 * MIN);
  expect(r.status).toBe(429);
  expect(r.body).toEqual({ error: "少し待ってください" });
  expect((await w.word(2, "こっちは置ける", NOW + 5 * MIN)).status).toBe(200);
  await w.hello(1, "関東", NOW + HOUR);
  expect((await w.word(1, "1 時間たった", NOW + HOUR + 6 * MIN)).status).toBe(200);
});

test("AC-6: 全員の一言は 1 時間に 600 回まで (機械的な大量投稿の対策)", async () => {
  const w = world();
  for (let n = 0; n < 61; n++) await w.hello(n);
  for (let n = 0; n < 60; n++)
    for (let i = 0; i < 10; i++) expect((await w.word(n, `ひとこと${i}`, NOW + i)).status).toBe(200);
  expect((await w.word(60, "601 回目", NOW + 20)).status).toBe(429);
});

test("AC-7: DELETE /api/word で自分の一言を消せる。ほかの端末の一言は消えない", async () => {
  const w = world();
  await w.hello(1);
  await w.hello(2, "関東", NOW + 1);
  await w.word(1, "眠れない");
  await w.word(2, "起きてる");
  const r = await w.call("DELETE", "word", { body: { key: key(1) } });
  expect(r.body).toEqual({ ok: true });
  expect(words(w)).toEqual([{ word: null }, { word: "起きてる" }]);
  expect((await w.call("DELETE", "word", { body: { key: key(9) } })).status).toBe(404);
});

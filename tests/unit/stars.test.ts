import { expect, test } from "vitest";
import { SKY } from "../../src/worker/db";
import { ownerOf } from "../../src/worker/stars";
import { key, NOW, world } from "./plan/worker-harness";

test("ownerOf は SHA-256 の 16 進 64 字 (同じ合言葉なら同じ値、違えば違う値)", async () => {
  const a = await ownerOf("A".repeat(43));
  expect(a).toMatch(/^[0-9a-f]{64}$/);
  expect(await ownerOf("A".repeat(43))).toBe(a);
  expect(await ownerOf("B".repeat(43))).not.toBe(a);
  // 空文字の SHA-256 (よく知られた値) で、形の変換が正しいことを確かめる
  expect(await ownerOf("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
});

test("空がいっぱい (星が starsMax 個) なら、新しい端末の hello は 503。答えは no-store", async () => {
  const w = world();
  const vals = Array.from(
    { length: SKY.starsMax },
    (_, i) => `('s${i}', 'o${i}', '', NULL, NULL, ${NOW}, ${NOW})`,
  );
  w.d1.db.exec(`INSERT INTO stars VALUES ${vals.join(",")}`);
  const r = await w.hello(1);
  expect(r.status).toBe(503);
  expect(r.body).toEqual({ error: "空がいっぱい" });
  expect(r.headers.get("Cache-Control")).toBe("no-store");
});

test("星の道でない POST は、今までどおりログインの処理に進む (401)", async () => {
  const w = world();
  expect((await w.call("POST", "clothes", { body: {} })).status).toBe(401);
});

test("星の道 (sky・hello・word) でメソッドが合わないものは 404 (ログインの処理に進めない)", async () => {
  const w = world();
  for (const [m, path] of [
    ["GET", "hello"],
    ["GET", "word"],
    ["POST", "word"],
    ["DELETE", "sky"],
  ] as const) {
    const r = await w.call(m, path, m === "GET" ? {} : { body: {} });
    expect(r.status).toBe(404);
    expect(r.body).toEqual({ error: "見つからない" });
  }
});

test("一言: 形が違えば 400、制御文字は「改行は使えません」、答えは no-store", async () => {
  const w = world();
  await w.hello(1);
  const bad = await w.call("PUT", "word", { body: { key: "short", word: "a", terms: 1 } });
  expect(bad.status).toBe(400);
  expect(bad.body).toEqual({ error: "形が違う" });
  expect(bad.headers.get("Cache-Control")).toBe("no-store");
  const tab = await w.word(1, "タブ\tあり");
  expect(tab.body).toEqual({ error: "改行は使えません" });
  const del = await w.call("DELETE", "word", { body: { key: 1 } });
  expect(del.status).toBe(400);
  expect(del.body).toEqual({ error: "形が違う" });
});

test("Spec_OwnerOnly: ほかの端末の一言は変えられず、消せない", async () => {
  const w = world();
  await w.hello(1);
  await w.hello(2, "近畿", NOW + 1);
  await w.word(1, "眠れない");
  // 端末 2 が PUT・DELETE しても、効くのは端末 2 の星だけ。端末 1 の一言は残る
  expect((await w.word(2, "書きかえ")).status).toBe(200);
  const rows = () => w.d1.rows("SELECT word FROM stars ORDER BY arrived_at");
  expect(rows()).toEqual([{ word: "眠れない" }, { word: "書きかえ" }]);
  expect((await w.call("DELETE", "word", { body: { key: key(2) } })).body).toEqual({ ok: true });
  expect(rows()).toEqual([{ word: "眠れない" }, { word: null }]);
  // 星のない端末 3 は、誰の一言にも届かない
  expect((await w.word(3, "よその星")).status).toBe(404);
  expect((await w.call("DELETE", "word", { body: { key: key(3) } })).status).toBe(404);
  expect(rows()).toEqual([{ word: "眠れない" }, { word: null }]);
});

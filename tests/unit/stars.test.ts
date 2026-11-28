import { expect, test } from "vitest";
import { SKY } from "../../src/worker/db";
import { ownerOf } from "../../src/worker/stars";
import { NOW, world } from "./plan/worker-harness";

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
  expect((await w.call("GET", "hello")).status).toBe(401);
});

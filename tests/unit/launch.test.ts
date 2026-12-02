// 知らせる前の直し (2026-12-02): 言葉の検査・夜ごとの数・空の使い回し・読み直しの間隔・シェアの文
import { expect, test } from "vitest";
import { nightOf, Store } from "../../src/worker/db";
import { SKY_REUSE_MS } from "../../src/worker/stars";
import { skyEvery, SKY_MS } from "../../src/SkyScreen";
import { shareText, xIntent } from "../../src/Settings";
import { isAbusive, needsCare } from "../../src/words";
import { MIN, NOW, world } from "./plan/worker-harness";

test("needsCare: つらさの言葉はひらがな・カタカナ・空白まじりでも見つけ、ふつうの夜の言葉は通す", () => {
  for (const w of [
    "死にたい",
    "シニタイ",
    "し に た い",
    "消えたい夜",
    "生きるのがつらい",
    "リスカした",
    "楽になりたい",
  ])
    expect(needsCare(w), w).toBe(true);
  for (const w of ["眠れない", "明日しんどい", "おやすみ", "流れ星みた", "しにものぐるい"])
    expect(needsCare(w), w).toBe(false);
});

test("isAbusive: 人を傷つける言葉・性的な言葉を止め、似た形のふつうの言葉は通す", () => {
  for (const w of ["しね", "死ね", "氏ね", "ころす", "消えろ", "キモい", "FUCK"])
    expect(isAbusive(w), w).toBe(true);
  for (const w of ["しねん", "おやすみ", "ころころ", "眠い"]) expect(isAbusive(w), w).toBe(false);
});

test("一言: つらさの言葉と、人を傷つける言葉はサーバーでも置かない", async () => {
  const w = world();
  await w.hello(1);
  expect((await w.word(1, "死にたい")).body).toEqual({ error: "その言葉は空には置きません" });
  expect((await w.word(1, "しね")).body).toEqual({ error: "その言葉は置けません" });
  const sky = await w.call("GET", "sky");
  expect((sky.body.stars as { word: string | null }[])[0]?.word).toBeNull();
});

test("夜ごとの数: いちばん多かった同時の人数と、来た星の数。0 時を過ぎても同じ夜", async () => {
  expect(nightOf(Date.parse("2026-12-14T21:00:00+09:00"))).toBe("2026-12-14");
  expect(nightOf(Date.parse("2026-12-15T02:00:00+09:00"))).toBe("2026-12-14");
  expect(nightOf(Date.parse("2026-12-15T12:30:00+09:00"))).toBe("2026-12-15");
  const w = world();
  for (const n of [1, 2, 3]) await w.hello(n);
  await w.hello(1, "関東", NOW + MIN); // 灯し直しは来た数に入れない
  const rows = await new Store(w.env).nights(5);
  expect(rows).toEqual([{ night: nightOf(NOW), peak: 3, arrivals: 3 }]);
});

test("空の答えは同じ Worker の中で 5 秒だけ使い回す。新しい星・一言はすぐ見える", async () => {
  const w = world();
  await w.hello(1);
  const a = await w.call("GET", "sky");
  expect(a.body.count).toBe(1);
  // D1 に直接入れた星は、使い回しの間は見えない
  w.d1.db.exec(`INSERT INTO stars VALUES ('x', 'ox', '', NULL, NULL, ${NOW}, ${NOW})`);
  expect((await w.call("GET", "sky", { now: NOW + 1000 })).body.count).toBe(1);
  expect((await w.call("GET", "sky", { now: NOW + SKY_REUSE_MS })).body.count).toBe(2);
  await w.hello(2, "関東", NOW + SKY_REUSE_MS + 1);
  expect((await w.call("GET", "sky", { now: NOW + SKY_REUSE_MS + 2 })).body.count).toBe(3);
});

test("読み直しの間隔: 30 人までは 15 秒、100 人までは 30 秒、それより多ければ 60 秒", () => {
  expect(skyEvery(0)).toBe(SKY_MS);
  expect(skyEvery(29)).toBe(15_000);
  expect(skyEvery(30)).toBe(30_000);
  expect(skyEvery(100)).toBe(60_000);
});

test("シェアの文: 本当の人数だけ。2 人より少なければ人数を出さない", () => {
  expect(shareText(5, false)).toBe("いま 5 人が起きています。 #夜ふかし星座");
  expect(shareText(1, false)).not.toMatch(/\d/);
  expect(shareText(null, true)).not.toMatch(/\d/);
  expect(xIntent("a b")).toBe(
    "https://x.com/intent/post?text=a%20b&url=https%3A%2F%2Fyofukashi-seiza.wakuwaku-factory.workers.dev%2F",
  );
});

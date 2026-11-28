// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 星を置く Store の関数 (src/worker/db.ts)。星は 10 分見ていなければ消え、一言は 3 時間で消える。ひとり 1 つ。
import { expect, test } from "vitest";
import { SKY, Store } from "../../../src/worker/db";
import { fakeEnv } from "../fake-d1";

const NOW = 1_800_000_000_000;
const MIN = 60_000;

function setup() {
  const { d1, env } = fakeEnv();
  return { d1, s: new Store(env) };
}

test("AC-1: 期限と上限の値", () => {
  expect(SKY.starTtlMs).toBe(10 * MIN);
  expect(SKY.wordTtlMs).toBe(180 * MIN);
  expect(SKY.skyMax).toBe(150);
  expect(SKY.starsMax).toBe(5000);
});

test("AC-2: hello は初めてなら星を作る。生きている星があれば同じ星のまま見た時刻だけ進める", async () => {
  const { d1, s } = setup();
  expect(await s.hello("h1", "s1", "関東", NOW)).toEqual({ id: "s1", arrivedAt: NOW, isNew: true });
  expect(await s.hello("h1", "s9", "近畿", NOW + 5 * MIN)).toEqual({
    id: "s1",
    arrivedAt: NOW,
    isNew: false,
  });
  expect(d1.rows("SELECT id, region, seen_at FROM stars")).toEqual([
    { id: "s1", region: "近畿", seen_at: NOW + 5 * MIN },
  ]);
});

test("AC-3: 10 分より長く見ていない星は、次の hello で新しい星になり、一言も消える", async () => {
  const { d1, s } = setup();
  await s.hello("h1", "s1", "関東", NOW);
  await s.setWord("h1", "眠れない", NOW);
  const later = NOW + 10 * MIN + 1;
  expect(await s.hello("h1", "s2", "関東", later)).toEqual({ id: "s2", arrivedAt: later, isNew: true });
  expect(d1.rows("SELECT id, word FROM stars")).toEqual([{ id: "s2", word: null }]);
});

test("AC-4: sky は生きている星の数と星を返す。期限の切れた星は消し、3 時間たった一言は消す。owner は返さない", async () => {
  const { d1, s } = setup();
  await s.hello("h1", "s1", "関東", NOW - 11 * MIN);
  d1.db.exec(
    `INSERT INTO stars VALUES ('s2', 'h2', '東北', '古い一言', ${NOW - 181 * MIN}, ${NOW - 200 * MIN}, ${NOW - MIN})`,
  );
  await s.hello("h3", "s3", "", NOW);
  await s.setWord("h3", "夜勤おわった", NOW);
  const sky = await s.sky(NOW);
  expect(sky.count).toBe(2);
  expect(sky.stars).toEqual([
    { id: "s3", region: "", word: "夜勤おわった", arrivedAt: NOW },
    { id: "s2", region: "東北", word: null, arrivedAt: NOW - 200 * MIN },
  ]);
  expect(JSON.stringify(sky)).not.toContain("h2");
  expect(d1.rows("SELECT id FROM stars ORDER BY id")).toEqual([{ id: "s2" }, { id: "s3" }]);
});

test("AC-5: sky の星は skyMax 件まで。一言のある星が先、そのあとは来たのが新しい順。数は本当の数", async () => {
  const { s } = setup();
  for (let i = 0; i < 160; i++) await s.hello(`h${i}`, `s${i}`, "関東", NOW - 160 + i);
  await s.setWord("h0", "いちばん古いけど一言あり", NOW);
  const sky = await s.sky(NOW);
  expect(sky.count).toBe(160);
  expect(sky.stars).toHaveLength(150);
  expect(sky.stars[0]?.id).toBe("s0");
  expect(sky.stars[1]?.id).toBe("s159");
  expect(sky.stars[149]?.id).toBe("s11");
});

test("AC-6: setWord は生きている自分の星の一言を入れ替える (ひとり 1 件)。clearWord で消える。星がなければ false", async () => {
  const { d1, s } = setup();
  expect(await s.setWord("h1", "眠れない", NOW)).toBe(false);
  await s.hello("h1", "s1", "関東", NOW);
  expect(await s.setWord("h1", "眠れない", NOW)).toBe(true);
  expect(await s.setWord("h1", "やっぱり起きてる", NOW + MIN)).toBe(true);
  expect(d1.rows("SELECT word, word_at FROM stars")).toEqual([
    { word: "やっぱり起きてる", word_at: NOW + MIN },
  ]);
  expect(await s.clearWord("h1")).toBe(true);
  expect(d1.rows("SELECT word, word_at FROM stars")).toEqual([{ word: null, word_at: null }]);
  expect(await s.clearWord("h2")).toBe(false);
});

test("AC-7: hello は星が starsMax 個あると、新しい星を作らず null", async () => {
  const { d1, s } = setup();
  const vals = Array.from(
    { length: SKY.starsMax },
    (_, i) => `('s${i}', 'h${i}', '', NULL, NULL, ${NOW}, ${NOW})`,
  );
  d1.db.exec(`INSERT INTO stars VALUES ${vals.join(",")}`);
  expect(await s.hello("new", "sx", "関東", NOW)).toBeNull();
  expect(await s.hello("h1", "sy", "関東", NOW)).toEqual({ id: "s1", arrivedAt: NOW, isNew: false });
});

test("AC-8: 回数の記録。owner ごとと、全員 (null) で数える。1 時間より古い記録は消える", async () => {
  const { d1, s } = setup();
  await s.recordAction("h1", "word", NOW - 70 * MIN);
  await s.recordAction("h1", "word", NOW - 5 * MIN);
  await s.recordAction("h2", "word", NOW - 4 * MIN);
  await s.recordAction("h1", "hello", NOW - 3 * MIN);
  expect(await s.countActions("h1", "word", NOW - 10 * MIN)).toBe(1);
  expect(await s.countActions(null, "word", NOW - 10 * MIN)).toBe(2);
  expect(await s.countActions("h1", "hello", NOW - 10 * MIN)).toBe(1);
  expect((d1.rows("SELECT * FROM star_actions") as unknown[]).length).toBe(3);
});

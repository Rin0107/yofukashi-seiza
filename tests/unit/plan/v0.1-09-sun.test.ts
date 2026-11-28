// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 昼と夜 (src/sun.ts) と、来てからの時間の言葉 (src/ago.ts)。持ち主の指定:「昼間バージョンも。ずっと夜だと変でしょう」。
// 日の出・日の入りは端末の中で、選んだ地方の代表の地点 (src/regions.ts の CENTER) で計算する。位置は送らない。「どこか」は関東で計算する。
import { expect, test } from "vitest";
import { ago } from "../../../src/ago";
import { CENTER } from "../../../src/regions";
import { skyPhase, sunTimes } from "../../../src/sun";

/** 2026-11-28 の日本時間 h:m (UTC で作る。テストの機械の時間帯に左右されない) */
const jst = (h: number, m = 0) => new Date(Date.UTC(2026, 10, 28, h - 9, m));
const hm = (d: Date) => (d.getTime() - jst(0).getTime()) / 60_000;

test("AC-1: 代表の地点は札幌・仙台・東京・名古屋・大阪・広島・福岡 (小数 2 桁)", () => {
  expect(CENTER["北海道"]).toEqual({ lat: 43.06, lng: 141.35 });
  expect(CENTER["東北"]).toEqual({ lat: 38.27, lng: 140.87 });
  expect(CENTER["関東"]).toEqual({ lat: 35.68, lng: 139.77 });
  expect(CENTER["中部"]).toEqual({ lat: 35.18, lng: 136.91 });
  expect(CENTER["近畿"]).toEqual({ lat: 34.69, lng: 135.5 });
  expect(CENTER["中国・四国"]).toEqual({ lat: 34.4, lng: 132.46 });
  expect(CENTER["九州・沖縄"]).toEqual({ lat: 33.59, lng: 130.4 });
});

test("AC-2: 東京の 2026-11-28 の日の出は 6:29 ごろ、日の入りは 16:29 ごろ (±6 分)", () => {
  const t = sunTimes(jst(12), "関東");
  expect(Math.abs(hm(t.rise) - (6 * 60 + 29))).toBeLessThanOrEqual(6);
  expect(Math.abs(hm(t.set) - (16 * 60 + 29))).toBeLessThanOrEqual(6);
});

test("AC-3: skyPhase は日の出から日の入りまで day、ほかは night", () => {
  expect(skyPhase(jst(2), "関東")).toBe("night");
  expect(skyPhase(jst(6, 0), "関東")).toBe("night");
  expect(skyPhase(jst(7, 0), "関東")).toBe("day");
  expect(skyPhase(jst(12), "関東")).toBe("day");
  expect(skyPhase(jst(16, 0), "関東")).toBe("day");
  expect(skyPhase(jst(17, 0), "関東")).toBe("night");
  expect(skyPhase(jst(23, 30), "関東")).toBe("night");
});

test("AC-4: 地方で変わる: 17:00 の福岡はまだ昼、16:15 の札幌はもう夜。「どこか」は関東と同じ", () => {
  expect(skyPhase(jst(17, 0), "九州・沖縄")).toBe("day");
  expect(skyPhase(jst(16, 15), "北海道")).toBe("night");
  expect(skyPhase(jst(16, 15), "関東")).toBe("day");
  for (const h of [2, 7, 12, 16, 17]) expect(skyPhase(jst(h), ""), String(h)).toBe(skyPhase(jst(h), "関東"));
});

test("AC-5: ago は 1 分未満「いま」、60 分未満「N 分前」、それより前は「N 時間前」(切り捨て)", () => {
  const M = 60_000;
  expect(ago(0)).toBe("いま");
  expect(ago(59_999)).toBe("いま");
  expect(ago(M)).toBe("1 分前");
  expect(ago(59 * M + 59_000)).toBe("59 分前");
  expect(ago(60 * M)).toBe("1 時間前");
  expect(ago(150 * M)).toBe("2 時間前");
  expect(ago(-5000)).toBe("いま");
});

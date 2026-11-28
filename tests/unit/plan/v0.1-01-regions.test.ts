// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 規約の版 (src/terms.ts) と、地方の一覧・となりの地方・明るさの 3 段 (src/regions.ts)。
// 持ち主の指定: 明るさは同じ地域・となりの地域・遠い地域の 3 段まで (細かくすると近くの人が分かるので)。
import { expect, test } from "vitest";
import { CENTER, NEAR, REGIONS, regionLabel, tier } from "../../../src/regions";
import { TERMS_VERSION } from "../../../src/terms";

test("AC-1: 規約の版は 1 以上の整数", () => {
  expect(Number.isInteger(TERMS_VERSION)).toBe(true);
  expect(TERMS_VERSION).toBeGreaterThanOrEqual(1);
});

test("AC-2: 地方は 7 つ。となりは両向きで、自分自身を含まない", () => {
  expect([...REGIONS]).toEqual(["北海道", "東北", "関東", "中部", "近畿", "中国・四国", "九州・沖縄"]);
  for (const r of REGIONS) {
    expect(NEAR[r].length, r).toBeGreaterThan(0);
    expect(NEAR[r], r).not.toContain(r);
    for (const n of NEAR[r]) expect(NEAR[n], `${r}→${n}`).toContain(r);
  }
  expect([...NEAR["関東"]].sort()).toEqual(["中部", "東北"].sort());
  expect([...NEAR["北海道"]]).toEqual(["東北"]);
});

test("AC-3: tier は同じ地方 1、となり 2、遠い 3。どちらかが選ばれていない (空文字) なら 3", () => {
  expect(tier("関東", "関東")).toBe(1);
  expect(tier("関東", "東北")).toBe(2);
  expect(tier("関東", "九州・沖縄")).toBe(3);
  expect(tier("", "関東")).toBe(3);
  expect(tier("関東", "")).toBe(3);
  expect(tier("", "")).toBe(3);
});

test("AC-4: 地方の表示名。空文字は「どこか」", () => {
  expect(regionLabel("近畿")).toBe("近畿");
  expect(regionLabel("")).toBe("どこか");
});

test("AC-5: 日の出の計算に使う代表の地点が、どの地方にもあり日本の中", () => {
  for (const r of REGIONS) {
    const c = CENTER[r];
    expect(c.lat, r).toBeGreaterThan(24);
    expect(c.lat, r).toBeLessThan(46);
    expect(c.lng, r).toBeGreaterThan(122);
    expect(c.lng, r).toBeLessThan(146);
  }
});

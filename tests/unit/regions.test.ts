import { expect, test } from "vitest";
import { isRegion } from "../../src/regions";

test("空文字と地方の名前は地方として扱う", () => {
  expect(isRegion("")).toBe(true);
  expect(isRegion("近畿")).toBe(true);
});

test("地方でない値は扱わない", () => {
  expect(isRegion("東京")).toBe(false);
  expect(isRegion(1)).toBe(false);
});

import { expect, test } from "vitest";
import { sunTimes } from "../../src/sun";

test("夏至 (2026-06-21) の東京の日の出は 4:25 ごろ (±6 分)", () => {
  const noon = new Date(Date.UTC(2026, 5, 21, 3));
  const midnight = Date.UTC(2026, 5, 21, -9);
  const { rise } = sunTimes(noon, "関東");
  const min = (rise.getTime() - midnight) / 60_000;
  expect(Math.abs(min - (4 * 60 + 25))).toBeLessThanOrEqual(6);
});

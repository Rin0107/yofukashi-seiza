import { expect, test } from "vitest";
import { findPersonalInfo } from "../../src/pii";

test("9 桁の数字は電話番号にしない", () => {
  expect(findPersonalInfo("03-1234-567")).toBeNull();
});

test("郵便番号だけでも住所にする", () => {
  expect(findPersonalInfo("〒1600023")).toBe("住所");
});

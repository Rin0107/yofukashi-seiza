// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vitest";
import { starKey } from "../../src/device";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

test("localStorage が使えない (setItem が投げる) ときも、starKey は 43 字の base64url を返す", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("QuotaExceededError");
  });
  expect(starKey()).toMatch(/^[A-Za-z0-9_-]{43}$/);
});

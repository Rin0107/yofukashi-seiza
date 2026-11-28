import fc from "fast-check";
import { expect, test } from "vitest";
import { wrapDelta } from "../../src/sky";
import { runs } from "./fc";

test("PBT: wrapDelta の答えはいつも -size/2 以上 size/2 未満", () => {
  fc.assert(
    fc.property(
      fc.double({ min: -1e6, max: 1e6, noNaN: true }),
      fc.integer({ min: 1, max: 10_000 }),
      (d, size) => {
        const r = wrapDelta(d, size);
        expect(r).toBeGreaterThanOrEqual(-size / 2);
        expect(r).toBeLessThan(size / 2);
      },
    ),
    runs(),
  );
});

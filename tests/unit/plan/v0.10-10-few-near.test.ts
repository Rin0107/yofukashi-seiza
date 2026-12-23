// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 の一番の弱点: 人が少ない夜は、ほかの人の星が画面にほとんど見えず、「誰かが灯っている」が伝わらない。
// ほかの星が 6 つまでの夜は、360px の画面でも、開いたまま全部が見える所に置く。
import { expect, test } from "vitest";
import { place, wrapDelta, WORLD } from "../../../src/sky";

for (const n of [1, 2, 3, 4, 5, 6])
  test(`AC-1: ほかの人が ${n} 人の夜は、30 通りのどの夜も、全員が開いた画面の中 (左右 150・上下 230 まで)`, () => {
    for (let k = 0; k < 30; k++) {
      const p = place(["me", ...Array.from({ length: n }, (_, i) => `n${k}-${i}`)], "me");
      const pts = Object.entries(p).filter(([id]) => id !== "me");
      expect(pts).toHaveLength(n);
      for (const [id, q] of pts) {
        expect(Math.abs(wrapDelta(q.x - 600, WORLD.w)), id).toBeLessThanOrEqual(150);
        expect(Math.abs(wrapDelta(q.y - 600, WORLD.h)), id).toBeLessThanOrEqual(230);
        expect(Math.hypot(q.x - 600, q.y - 600), id).toBeGreaterThanOrEqual(140);
        for (const [id2, r] of pts)
          if (id2 !== id) expect(Math.hypot(q.x - r.x, q.y - r.y), `${id}-${id2}`).toBeGreaterThanOrEqual(70);
      }
    }
  });

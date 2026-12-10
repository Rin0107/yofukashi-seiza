// @vitest-environment happy-dom
// 計画 v0.6 の受け入れテスト (v0.5 の #104 を分け直した。吹き出しは .bubble で探す。wk が sha256 で固定する。変えない)
// 評価 3: 空をドラッグして自分の星が画面の外に出ても、「わたし」の吹き出しが左端に残る。
// 止めた所の真ん中の近く (120px 以内) に星がなければ、吹き出しは出さない。◎ で戻ると「わたし」がまた出る。
import { afterEach, expect, test } from "vitest";
import { place, wrapDelta, WORLD, type Pt } from "../../../src/sky";
import { advance, button, click, drag, ME, OTHERS, render, setup, teardown } from "./app-harness";

afterEach(teardown);

/** 吹き出し (.bubble)。一言の入力欄 (aria-label="ひとこと") と取り違えない。 */
const bubble = (root: Element) => root.querySelector(".bubble") as HTMLElement | null;

const ids = [ME.id, ...OTHERS.map((o) => o.id)];
const near = (a: Pt, b: Pt) => Math.hypot(wrapDelta(a.x - b.x, WORLD.w), wrapDelta(a.y - b.y, WORLD.h));

/** どの星からも 200px 以上離れた空の場所 (50px おきに探す)。 */
function emptySpot(): Pt {
  const pos = place(ids, ME.id);
  for (let x = 0; x < WORLD.w; x += 50)
    for (let y = 0; y < WORLD.h; y += 50) {
      const p = { x, y };
      if (Object.values(pos).every((q) => near(p, q) >= 200)) return p;
    }
  throw new Error("空いた場所がない");
}

test("AC-1: 真ん中の近くに星がない所で止めると、吹き出しは出ない", async () => {
  setup();
  const el = await render();
  expect(bubble(el)).not.toBeNull();
  const spot = emptySpot();
  // 見る場所は指と逆に動く (view = 600 - dx)
  await drag(el, wrapDelta(600 - spot.x, WORLD.w), wrapDelta(600 - spot.y, WORLD.h));
  const sky = el.querySelector('[aria-label="空"]') as HTMLElement;
  expect(near({ x: Number(sky.dataset.x), y: Number(sky.dataset.y) }, spot)).toBeLessThan(2);
  expect(bubble(el)).toBeNull();
});

test("AC-2: そのあと ◎ で自分の星に戻ると、「わたし」の吹き出しがまた出る", async () => {
  setup();
  const el = await render();
  const spot = emptySpot();
  await drag(el, wrapDelta(600 - spot.x, WORLD.w), wrapDelta(600 - spot.y, WORLD.h));
  expect(bubble(el)).toBeNull();
  await click(button(el, "自分の星へ戻る"));
  await advance(1000);
  expect(bubble(el)?.querySelector(".bubble-meta")?.textContent).toContain("わたし");
});

test("AC-3: 星の近く (40px 以内) で止めれば、その星の吹き出し", async () => {
  setup();
  const el = await render();
  const p = place(ids, ME.id)["s-kinki"] as Pt;
  await drag(el, wrapDelta(600 - (p.x + 30), WORLD.w), wrapDelta(600 - p.y, WORLD.h));
  expect(bubble(el)?.querySelector(".bubble-meta")?.textContent).toContain("近畿");
});

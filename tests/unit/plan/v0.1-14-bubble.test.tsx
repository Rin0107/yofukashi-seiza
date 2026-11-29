// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 持ち主:「中心付近に当たった星のひとことが自動で表示されるようにして。いちいちタップするのめんどくさい」「中心の薄い円いらない」
// 「自分の星は「関東」とかじゃなくて「わたし」にして」「ひとことなしは「こんばんは」にしましょう」。
// 吹き出し [aria-label="ひとこと"] の中: .bubble-meta (地方 · 何分前、その他 ⋯) と .bubble-word (一言)。
import { afterEach, expect, test } from "vitest";
import { place, thin, wrapDelta, WORLD } from "../../../src/sky";
import { bubble, click, drag, ME, OTHERS, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

const meta = (el: Element) => bubble(el)?.querySelector(".bubble-meta")?.textContent ?? "";
const word = (el: Element) => bubble(el)?.querySelector(".bubble-word") as HTMLElement | null;

/** 画面と同じ並べ方で、その星を真ん中に持ってくるドラッグの量。 */
function toCenter(id: string): [number, number] {
  const shown = thin([ME, ...OTHERS], 150, ME.id);
  const p = place(
    shown.map((s) => s.id),
    ME.id,
  )[id] as { x: number; y: number };
  return [-wrapDelta(p.x - 600, WORLD.w), -wrapDelta(p.y - 600, WORLD.h)];
}

test("AC-1: 開いたときは自分の星の吹き出し「わたし」。一言がなければ「こんばんは」", async () => {
  setup();
  const el = await render();
  expect(meta(el)).toContain("わたし");
  expect(word(el)?.textContent).toBe("こんばんは");
  expect(word(el)?.classList.contains("hello")).toBe(true);
});

test("AC-2: 星を押すと、その星の地方・何分前・一言", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  expect(meta(el)).toContain("近畿");
  expect(meta(el)).toContain("5 分前");
  expect(word(el)?.textContent).toBe("レポート終わらない");
  expect(word(el)?.classList.contains("hello")).toBe(false);
  await click(star(el, "s-doko"));
  expect(meta(el)).toContain("どこか");
  expect(meta(el)).toContain("30 分前");
});

test("AC-3: 空を動かして止めると、真ん中にいちばん近い星の吹き出しが自動で出る", async () => {
  setup();
  const el = await render();
  const [dx, dy] = toCenter("s-touhoku");
  await drag(el, dx, dy);
  expect(meta(el)).toContain("東北");
  expect(meta(el)).toContain("1 時間前");
  expect(word(el)?.textContent).toBe("こんばんは");
  const [ex, ey] = toCenter("s-kinki");
  await drag(el, ex - dx, ey - dy);
  expect(word(el)?.textContent).toBe("レポート終わらない");
});

test("AC-4: 真ん中に印 (円) を置かない", async () => {
  setup();
  const el = await render();
  expect(el.querySelector(".center-mark, .reticle, [data-center]")).toBeNull();
});

test("AC-5: 自分の一言があれば「わたし」の吹き出しに出る", async () => {
  const w = setup();
  w.sky = { count: 4, stars: [{ ...ME, word: "眠れない" }, ...OTHERS] };
  const el = await render();
  expect(meta(el)).toContain("わたし");
  expect(word(el)?.textContent).toBe("眠れない");
});

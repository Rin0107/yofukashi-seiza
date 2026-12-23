// @vitest-environment happy-dom
// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8: 人が来る・非表示にするたびに、ほかの星の場所が一斉にずれる (927px 飛んだ星もあった)。
// 一度置いた星は、開いているあいだ動かさない。新しい星だけを空いた所に置く。
import { afterEach, expect, test } from "vitest";
import { place, wrapDelta, WORLD, type Pt } from "../../../src/sky";
import { advance, bubble, click, NOW, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}-${(i * 7919) % 1000}`);
const dist = (a: Pt, b: Pt) => Math.hypot(wrapDelta(a.x - b.x, WORLD.w), wrapDelta(a.y - b.y, WORLD.h));

test("AC-1: place の 3 つ目 (前の場所) にある星は動かず、新しい星は 70 以上・自分から 140 以上はなれる", () => {
  const before = place(["me", ...ids(8)], "me");
  const after = place(["me", ...ids(40)], "me", before);
  for (const id of ids(8)) expect(after[id], id).toEqual(before[id]);
  const others = ids(40);
  for (const [i, a] of others.entries()) {
    expect(dist(after[a] as Pt, { x: 600, y: 600 }), a).toBeGreaterThanOrEqual(140);
    for (const b of others.slice(i + 1))
      expect(dist(after[a] as Pt, after[b] as Pt), `${a}-${b}`).toBeGreaterThanOrEqual(70);
  }
});

test("AC-2: 前の場所を渡さなければ今までと同じ。前の場所があっても自分は真ん中", () => {
  expect(place(["me", ...ids(8)], "me", {})).toEqual(place(["me", ...ids(8)], "me"));
  expect(place(["me", "a"], "me", { me: { x: 1, y: 1 } }).me).toEqual({ x: 600, y: 600 });
});

const where = (el: Element) =>
  Object.fromEntries(
    [...el.querySelectorAll<HTMLElement>("[data-star]")].map((s) => [
      s.dataset.star as string,
      s.style.transform,
    ]),
  );

test("AC-3: 30 人来ても、非表示にしても、元からいた星は画面で動かない", async () => {
  const w = setup();
  const el = await render();
  const first = where(el);
  w.sky = {
    count: 34,
    stars: [
      ...w.sky.stars,
      ...ids(30).map((id) => ({ id, region: "関東", word: "起きてる", arrivedAt: NOW })),
    ],
  };
  await advance(60_000);
  const second = where(el);
  expect(Object.keys(second).length).toBe(34);
  for (const id of ["me", "s-kinki", "s-touhoku", "s-doko"]) expect(second[id], id).toBe(first[id]);
  await click(star(el, "s-kinki"));
  await click(bubble(el)?.querySelector('[aria-label="その他"]'));
  await click(document.querySelector('[role="menuitem"]'));
  const third = where(el);
  expect(third["s-kinki"]).toBeUndefined();
  for (const id of Object.keys(third)) expect(third[id], id).toBe(second[id]);
});

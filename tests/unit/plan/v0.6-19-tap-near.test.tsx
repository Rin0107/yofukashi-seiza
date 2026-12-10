// @vitest-environment happy-dom
// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 星は小さい (長くいる人は 6px ほど) ので、指で押しにくい。空をタップしたとき、
// 指から 24px 以内にいちばん近い星があれば、その星の吹き出しを出す (星そのものを押さなくても)。遠ければ何もしない。
import { act } from "react";
import { afterEach, expect, test } from "vitest";
import { place, type Pt } from "../../../src/sky";
import { ME, OTHERS, render, settle, setup, teardown } from "./app-harness";

afterEach(teardown);

const ids = [ME.id, ...OTHERS.map((o) => o.id)];
const bubble = (root: Element) => root.querySelector(".bubble") as HTMLElement | null;

/** 空の上の (x, y) (画面の px) をタップする (動かさない pointerdown → pointerup)。 */
async function tap(root: Element, x: number, y: number) {
  const sky = root.querySelector('[aria-label="空"]') as HTMLElement;
  const ev = (type: string) =>
    new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, button: 0 });
  await act(async () => {
    sky.dispatchEvent(ev("pointerdown"));
    sky.dispatchEvent(ev("pointerup"));
  });
  await settle();
}
/** 空の場所 p が、開いたとき (自分の星が画面の真ん中) に画面のどこに出るか。 */
const screenOf = (p: Pt) => ({
  x: window.innerWidth / 2 + (p.x - 600),
  y: window.innerHeight / 2 + (p.y - 600),
});

test("AC-1: 星から 15px はなれた所をタップすると、その星の吹き出し", async () => {
  setup();
  const el = await render();
  const s = screenOf(place(ids, ME.id)["s-kinki"] as Pt);
  await tap(el, s.x + 15, s.y);
  expect(bubble(el)?.querySelector(".bubble-meta")?.textContent).toContain("近畿");
});

test("AC-2: どの星からも 24px より遠い所のタップでは、吹き出しは変わらない (わたしのまま)", async () => {
  setup();
  const el = await render();
  const pos = place(ids, ME.id);
  // 自分の星から右へ 70px (自分から 140 以内には星を置かないので、ほかの星はない)
  const me = screenOf(pos[ME.id] as Pt);
  await tap(el, me.x + 70, me.y);
  expect(bubble(el)?.querySelector(".bubble-meta")?.textContent).toContain("わたし");
});

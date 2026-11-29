// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 持ち主:「ぐりぐり動かせるようにしてね。あといつでも自分の星に戻れるUIもほしい」「端まで行ったら反対の端にでて回る感じ」。
// 空 ([aria-label="空"]) は今見ている真ん中の場所を data-x・data-y (空の座標、0〜1199) に出す。
import { afterEach, expect, test } from "vitest";
import { advance, button, click, drag, render, setup, teardown } from "./app-harness";

afterEach(teardown);

const view = (el: Element) => {
  const s = el.querySelector('[aria-label="空"]') as HTMLElement;
  return [Number(s.dataset.x), Number(s.dataset.y)];
};

test("AC-1: 初めは自分の星 (600, 600) を見ている", async () => {
  setup();
  const el = await render();
  expect(view(el)).toEqual([600, 600]);
});

test("AC-2: 指で左上へ動かすと、空の右下を見る (見る場所は指と逆に動く)", async () => {
  setup();
  const el = await render();
  await drag(el, -100, -40);
  expect(view(el)).toEqual([700, 640]);
});

test("AC-3: 端は反対側につながる", async () => {
  setup();
  const el = await render();
  await drag(el, 700, 0);
  expect(view(el)).toEqual([1100, 600]);
  await drag(el, 0, -700);
  expect(view(el)).toEqual([1100, 100]);
});

test("AC-4: 右下の「自分の星へ戻る」(◎) で、少しのあいだに (600, 600) に戻る", async () => {
  setup();
  const el = await render();
  await drag(el, 300, 200);
  const back = button(el, "自分の星へ戻る");
  expect(back?.textContent?.trim()).toBe("◎");
  await click(back);
  await advance(1000);
  expect(view(el)).toEqual([600, 600]);
});

test("AC-5: 星のボタンは空の座標に合わせて置かれ、見る場所が動くと一緒に動く (style.transform が変わる)", async () => {
  setup();
  const el = await render();
  const s = el.querySelector('[data-star="s-kinki"]') as HTMLElement;
  const before = s.style.transform;
  expect(before).toMatch(/translate\(/);
  await drag(el, -50, 0);
  expect(s.style.transform).not.toBe(before);
});

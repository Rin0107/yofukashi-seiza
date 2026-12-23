// @vitest-environment happy-dom
// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8: メニューの下 24px 以内に別の星があると、「非表示」を押しても隠れず、その別の星が選ばれる。
// 吹き出しの中のボタンを押した指は、空のタップとして数えない。
import { act } from "react";
import { afterEach, expect, test } from "vitest";
import { place, type Pt } from "../../../src/sky";
import { bubble, click, ME, OTHERS, render, settle, setup, star, teardown } from "./app-harness";

afterEach(teardown);

/** el を、別の星 id の真上の座標で押す (本物の指と同じ pointerdown → pointerup → click)。 */
async function press(el: Element, id: string) {
  const p = place([ME.id, ...OTHERS.map((o) => o.id)], ME.id)[id] as Pt;
  const at = {
    bubbles: true,
    clientX: window.innerWidth / 2 + (p.x - 600),
    clientY: window.innerHeight / 2 + (p.y - 600),
    pointerId: 1,
    button: 0,
  };
  await act(async () => void el.dispatchEvent(new PointerEvent("pointerdown", at)));
  await act(async () => void el.dispatchEvent(new PointerEvent("pointerup", at)));
  await settle();
  await click(el);
}

test("AC-1: ⋯ の下に別の星があっても、吹き出しは変わらずメニューが開く", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  await press(bubble(el)?.querySelector('[aria-label="その他"]') as Element, "s-touhoku");
  expect(bubble(el)?.textContent).toContain("近畿");
  expect(document.querySelector('[role="menu"]')).not.toBeNull();
});

test("AC-2: 「非表示」の下に別の星があっても、選んだ星が隠れる", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  await click(bubble(el)?.querySelector('[aria-label="その他"]'));
  await press(document.querySelector('[role="menuitem"]') as Element, "s-touhoku");
  expect(star(el, "s-kinki")).toBeNull();
  expect(star(el, "s-touhoku")).not.toBeNull();
  expect(JSON.parse(localStorage.getItem("yofukashi-seiza:hidden") ?? "[]")).toEqual(["s-kinki"]);
});

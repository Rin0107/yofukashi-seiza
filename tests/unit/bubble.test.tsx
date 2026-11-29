// @vitest-environment happy-dom
// 吹き出しの細かい決まり: タップでは選び直さない・途中で止めた指は無視・「自分の星へ戻る」で「わたし」に戻る。
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Bubble, keepInside } from "../../src/Bubble";
import { advance, bubble, button, click, drag, render, setup, star, teardown } from "./plan/app-harness";

afterEach(teardown);

const meta = (el: Element) => bubble(el)?.querySelector(".bubble-meta")?.textContent ?? "";

test("押した星は、5px 未満の動き (タップ) では変わらない", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  await drag(el, 2, 2);
  expect(meta(el)).toContain("近畿");
});

test("指が止められた (pointercancel) ときは選び直さない", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  const sky = el.querySelector('[aria-label="空"]') as HTMLElement;
  const ev = (type: string, x: number) =>
    new PointerEvent(type, { bubbles: true, clientX: x, clientY: 0, pointerId: 1 });
  await act(async () => {
    sky.dispatchEvent(ev("pointerdown", 0));
    sky.dispatchEvent(ev("pointermove", 300));
    sky.dispatchEvent(ev("pointercancel", 300));
    sky.dispatchEvent(ev("pointerup", 300));
  });
  expect(meta(el)).toContain("近畿");
});

test("「自分の星へ戻る」で吹き出しは「わたし」に戻る", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  await click(button(el, "自分の星へ戻る"));
  await advance(1000);
  expect(meta(el)).toContain("わたし");
});

test("Bubble: 一言があれば hello を付けず、そのまま出す (生の HTML にしない)", async () => {
  const el = document.createElement("div");
  document.body.appendChild(el);
  await act(async () =>
    createRoot(el).render(
      <Bubble self={false} region="" arrivedAt={0} now={0} x={0} y={0} word="<b>x</b>" />,
    ),
  );
  expect(el.querySelector(".bubble-meta")?.textContent).toBe("どこか· いま⋯");
  const w = el.querySelector(".bubble-word") as HTMLElement;
  expect(w.textContent).toBe("<b>x</b>");
  expect(w.classList.contains("hello")).toBe(false);
});

test("keepInside: 画面の端では内側 (端から 16px) に寄せる。幅 0 はそのまま", () => {
  expect(keepInside(500, 0, 360)).toBe(500);
  expect(keepInside(0, 100, 360)).toBe(0);
  expect(keepInside(500, 100, 360)).toBe(114);
  expect(keepInside(-500, 100, 360)).toBe(-114);
  expect(keepInside(500, 400, 360)).toBe(0);
});

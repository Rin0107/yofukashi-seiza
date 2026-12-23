// @vitest-environment happy-dom
// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 上の方の星を選ぶと、吹き出しが見出しの下にもぐって、地方と ⋯ が読めない。そのときは星の下に出す。
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { Bubble, HEADER_H, opensBelow } from "../../../src/Bubble";
import { prop, rule } from "./css";

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

test("AC-1: 見出し (72px) にかかるときだけ下に出す", () => {
  expect(HEADER_H).toBe(72);
  // 画面 800、吹き出し 56: 星の画面の上からの位置 = 400 + y
  expect(opensBelow(-300, 56, 800)).toBe(true);
  expect(opensBelow(-259, 56, 800)).toBe(true);
  expect(opensBelow(-258, 56, 800)).toBe(false);
  expect(opensBelow(0, 56, 800)).toBe(false);
  expect(opensBelow(-300, 0, 800)).toBe(false);
});
async function draw(y: number) {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(56);
  const el = document.createElement("div");
  document.body.appendChild(el);
  await act(async () =>
    createRoot(el).render(
      <Bubble self={false} region="近畿" arrivedAt={0} now={0} x={0} y={y} word="眠れない" />,
    ),
  );
  return el.querySelector(".bubble") as HTMLElement;
}
test("AC-2: 上の端の星の吹き出しに data-below が付く。真ん中の星には付かない", async () => {
  expect((await draw(-window.innerHeight / 2 + 80)).hasAttribute("data-below")).toBe(true);
  expect((await draw(0)).hasAttribute("data-below")).toBe(false);
});
test("AC-3: data-below の吹き出しは星の 14px 下 (昼も)、メニューは吹き出しの下の外", () => {
  for (const s of [".bubble[data-below]", '[data-sky="day"] .bubble[data-below]'])
    expect(prop(rule(s), "translate"), s).toBe("-50% 14px");
  const m = rule(".bubble[data-below] .menu");
  expect(prop(m, "bottom")).toBe("auto");
  expect(prop(m, "top")).toBe("calc(100% + 6px)");
});

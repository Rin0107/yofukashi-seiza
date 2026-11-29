// @vitest-environment happy-dom
// 設定のシート: 地方を変えたときの失敗、非表示をすべて戻すときの知らせ、読み込み中でも開けること。
import { afterEach, expect, test, vi } from "vitest";
import { bubble, button, click, dialog, render, setup, star, teardown } from "./plan/app-harness";

afterEach(teardown);

const open = (el: Element) => click(button(el.querySelector("header") as Element, "設定"));
const radio = (label: string) =>
  [...(dialog("設定") as Element).querySelectorAll('input[type="radio"]')].find(
    (x) => x.closest("label")?.textContent?.trim() === label,
  );

test("地方を変えたときの hello が失敗しても、地方は端末に残り、空と自分の星はそのまま", async () => {
  const w = setup();
  const el = await render();
  w.routes.hello = () => [500, { error: "だめ" }];
  await open(el);
  await click(radio("近畿"));
  expect(localStorage.getItem("yofukashi-seiza:region")).toBe(JSON.stringify("近畿"));
  expect((radio("近畿") as HTMLInputElement).checked).toBe(true);
  expect(el.querySelector('[role="alert"]')).toBeNull();
  expect(star(el, "me")).not.toBeNull();
});

test("地方を変えると、その地方で明るさの段を決め直す (近畿の星が同じ地方になる)", async () => {
  setup();
  const el = await render();
  expect(star(el, "s-kinki")?.dataset.tier).not.toBe("1");
  await open(el);
  await click(radio("近畿"));
  expect(star(el, "s-kinki")?.dataset.tier).toBe("1");
});

test("「非表示をすべて戻す」で「元に戻す」の知らせも消す", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  await click(bubble(el)?.querySelector('[aria-label="その他"]'));
  await click(document.querySelector('[role="menuitem"]'));
  expect(el.querySelector('[role="status"]')).not.toBeNull();
  await open(el);
  await click(button(dialog("設定") as Element, "非表示をすべて戻す"));
  expect(el.querySelector('[role="status"]')).toBeNull();
  expect(star(el, "s-kinki")).not.toBeNull();
});

test("空を読めないあいだも ⚙ から設定を開ける (規約とポリシーはいつでも読める)", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const w = setup();
  w.routes.sky = () => [500, { error: "だめ" }];
  const el = await render();
  expect(el.querySelector('[role="alert"]')).not.toBeNull();
  await open(el);
  await click(button(dialog("設定") as Element, "利用規約"));
  expect(dialog("利用規約")).not.toBeNull();
});

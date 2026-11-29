// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 持ち主:「通報は不要。非表示だけ。あと非表示のUIは三点リーダー付近に別ポップアップで出るようにして」。
// 非表示はその人の星と一言を自分の画面から消し、少しのあいだ「元に戻す」で取り消せる。一覧は端末だけ (サーバーに送らない)。
import { afterEach, expect, test } from "vitest";
import { advance, bubble, button, click, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

const menu = () => document.querySelector('[role="menu"][aria-label="星のメニュー"]');

test("AC-1: ⋯ を押すと、吹き出しの中に小さなメニューが出て「非表示」だけ。通報はない", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  await click(bubble(el)?.querySelector('[aria-label="その他"]'));
  const m = menu();
  expect(m).not.toBeNull();
  expect(bubble(el)?.contains(m)).toBe(true);
  expect([...(m as Element).querySelectorAll('[role="menuitem"]')].map((b) => b.textContent?.trim())).toEqual(
    ["非表示"],
  );
  expect(document.body.textContent).not.toContain("通報");
});

test("AC-2: 「非表示」でその星が空から消え、「元に戻す」で戻る", async () => {
  const w = setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  await click(bubble(el)?.querySelector('[aria-label="その他"]'));
  await click(menu()?.querySelector('[role="menuitem"]'));
  expect(star(el, "s-kinki")).toBeNull();
  expect(el.querySelector('[role="status"]')?.textContent).toContain("非表示にしました");
  await click(button(el, "元に戻す"));
  expect(star(el, "s-kinki")).not.toBeNull();
  expect(JSON.parse(localStorage.getItem("yofukashi-seiza:hidden") ?? "[]")).toEqual([]);
  expect(w.calls.filter((c) => !c.startsWith("POST hello") && c !== "GET sky")).toEqual([]);
});

test("AC-3: 取り消さなければ 5 秒で「元に戻す」が消え、端末に残る。開き直しても出ない", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-touhoku"));
  await click(bubble(el)?.querySelector('[aria-label="その他"]'));
  await click(menu()?.querySelector('[role="menuitem"]'));
  await advance(5000);
  expect(button(el, "元に戻す")).toBeUndefined();
  expect(JSON.parse(localStorage.getItem("yofukashi-seiza:hidden") ?? "[]")).toEqual(["s-touhoku"]);
  document.body.replaceChildren();
  const again = await render();
  expect(star(again, "s-touhoku")).toBeNull();
  expect(star(again, "s-kinki")).not.toBeNull();
});

test("AC-4: メニューの外を押すと閉じる", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  await click(bubble(el)?.querySelector('[aria-label="その他"]'));
  await click(el.querySelector("header"));
  expect(menu()).toBeNull();
});

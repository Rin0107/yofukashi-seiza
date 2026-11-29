// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 設定: 地方を変える (持ち主の決定 2026-11-28: 地方は自分で選び、あとで変えられる)・規約とポリシーをいつでも読める。
import { afterEach, expect, test } from "vitest";
import { button, click, dialog, render, setup, teardown } from "./app-harness";

afterEach(teardown);

test("AC-1: 上の「設定」で設定のシート。今の地方が選ばれている", async () => {
  setup();
  const el = await render();
  await click(button(el.querySelector("header") as Element, "設定"));
  const d = dialog("設定") as Element;
  expect(d).not.toBeNull();
  const checked = d.querySelector('fieldset[aria-label="あなたの地方"] input:checked') as HTMLInputElement;
  expect(checked.closest("label")?.textContent?.trim()).toBe("関東");
});

test("AC-2: 地方を変えると端末に残し、すぐその地方で hello し直す", async () => {
  const w = setup();
  const el = await render();
  await click(button(el.querySelector("header") as Element, "設定"));
  const d = dialog("設定") as Element;
  const r = [...d.querySelectorAll('input[type="radio"]')].find(
    (x) => x.closest("label")?.textContent?.trim() === "どこか",
  );
  await click(r);
  expect(localStorage.getItem("yofukashi-seiza:region")).toBe(JSON.stringify(""));
  const last = w.calls.filter((c) => c.startsWith("POST hello")).at(-1) as string;
  expect(JSON.parse(last.slice("POST hello ".length))).toMatchObject({ region: "" });
});

test("AC-3: 設定から利用規約とプライバシーポリシーを読める。「閉じる」でシートを閉じる", async () => {
  setup();
  const el = await render();
  await click(button(el.querySelector("header") as Element, "設定"));
  await click(button(dialog("設定") as Element, "利用規約"));
  expect(dialog("利用規約")).not.toBeNull();
  await click(button(dialog("利用規約") as Element, "閉じる"));
  await click(button(dialog("設定") as Element, "プライバシーポリシー"));
  expect(dialog("プライバシーポリシー")).not.toBeNull();
  await click(button(dialog("プライバシーポリシー") as Element, "閉じる"));
  await click(button(dialog("設定") as Element, "閉じる"));
  expect(dialog("設定")).toBeNull();
});

test("AC-4: 設定の「非表示をすべて戻す」で、端末の非表示の一覧を空にする", async () => {
  setup();
  localStorage.setItem("yofukashi-seiza:hidden", JSON.stringify(["s-kinki"]));
  const el = await render();
  expect(el.querySelector('[data-star="s-kinki"]')).toBeNull();
  await click(button(el.querySelector("header") as Element, "設定"));
  await click(button(dialog("設定") as Element, "非表示をすべて戻す"));
  expect(JSON.parse(localStorage.getItem("yofukashi-seiza:hidden") ?? "null")).toEqual([]);
  expect(el.querySelector('[data-star="s-kinki"]')).not.toBeNull();
});

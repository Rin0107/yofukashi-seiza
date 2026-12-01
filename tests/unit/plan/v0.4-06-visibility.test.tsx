// @vitest-environment happy-dom
// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// 守り「星は一定時間開いていなければ消える」: 画面が隠れているあいだ (別のアプリ・画面を消した) は灯し直さず、空も読まない。
// 戻ってきたら、すぐ灯し直して空を読む。
import { act } from "react";
import { afterEach, expect, test } from "vitest";
import { advance, MIN, render, settle, setup, teardown } from "./app-harness";

afterEach(() => {
  setVisibility("visible");
  teardown();
});

const count = (w: { calls: string[] }, p: string) => w.calls.filter((c) => c.startsWith(p)).length;

function setVisibility(v: "visible" | "hidden") {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => v });
  Object.defineProperty(document, "hidden", { configurable: true, get: () => v === "hidden" });
}
async function change(v: "visible" | "hidden") {
  setVisibility(v);
  await act(async () => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await settle();
}

test("AC-1: 隠れているあいだは、10 分たっても hello も sky も呼ばない", async () => {
  const w = setup();
  await render();
  const [h, s] = [count(w, "POST hello"), count(w, "GET sky")];
  await change("hidden");
  await advance(10 * MIN);
  expect(count(w, "POST hello")).toBe(h);
  expect(count(w, "GET sky")).toBe(s);
});

test("AC-2: 戻ってきたら、待たずに hello と sky を 1 回ずつ呼ぶ", async () => {
  const w = setup();
  await render();
  await change("hidden");
  await advance(5 * MIN);
  const [h, s] = [count(w, "POST hello"), count(w, "GET sky")];
  await change("visible");
  expect(count(w, "POST hello")).toBe(h + 1);
  expect(count(w, "GET sky")).toBe(s + 1);
});

test("AC-3: 戻ったあとは、また 2 分おきに灯し直す", async () => {
  const w = setup();
  await render();
  await change("hidden");
  await advance(5 * MIN);
  await change("visible");
  const h = count(w, "POST hello");
  await advance(2 * MIN);
  expect(count(w, "POST hello")).toBe(h + 1);
});

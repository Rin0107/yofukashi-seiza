// @vitest-environment happy-dom
// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: ⚙ が既定の記号の字で、見本の部品の線の太さ・色と合っていない。線の絵 (svg、太さ 1.5、currentColor) にする。
import { afterEach, expect, test } from "vitest";
import { button, render, setup, teardown } from "./app-harness";
import { rule } from "./css";

afterEach(teardown);

test("AC-1: 設定のボタンの中は、読み上げない svg の線の絵 (stroke は currentColor・太さ 1.5、塗りなし)", async () => {
  setup();
  const el = await render();
  const b = button(el.querySelector("header") as Element, "設定") as HTMLButtonElement;
  const svg = b.querySelector("svg");
  expect(svg).not.toBeNull();
  expect(svg?.getAttribute("aria-hidden")).toBe("true");
  expect(svg?.getAttribute("fill")).toBe("none");
  expect(svg?.getAttribute("stroke")).toBe("currentColor");
  expect(svg?.getAttribute("stroke-width")).toBe("1.5");
  expect(svg?.getAttribute("width")).toBe("22");
  expect(b.textContent?.trim()).toBe("");
});

test("AC-2: 記号の字 (::before の ⚙) は使わない", () => {
  expect(rule(".sky-header .settings::before")).toBe("");
});

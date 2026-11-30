// @vitest-environment happy-dom
// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: 地方の選択が、ブラウザ既定の fieldset の枠と青いラジオのまま。
// 見本 (案 D) の調子で、地方は丸いチップ (.chip) にする。選んだものは金色。ラジオは見えなくしても、キーボードと読み上げでは今までどおり。
import { readFileSync } from "node:fs";
import { afterEach, expect, test } from "vitest";
import { render, setup, teardown } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

test("AC-1: 地方の選択は枠のない fieldset で、8 つの label が .chip (中に radio)", async () => {
  setup({ agreed: false });
  const el = await render();
  const fs = el.querySelector("fieldset.region-picker") as HTMLFieldSetElement;
  const chips = [...fs.querySelectorAll("label")];
  expect(chips).toHaveLength(8);
  for (const c of chips) {
    expect(c.classList.contains("chip")).toBe(true);
    expect(c.querySelector('input[type="radio"]')).not.toBeNull();
  }
  const r = rule(".region-picker");
  expect(prop(r, "border")).toBe("0");
  expect(prop(r, "padding")).toBe("0");
});

test("AC-2: チップは丸い淡い枠。選んだチップは金色の地に濃い字", () => {
  const c = rule(".chip");
  expect(prop(c, "border")).toBe("1px solid var(--glass-line)");
  expect(prop(c, "border-radius")).toBe("var(--r-pill)");
  expect(prop(c, "min-height")).toBe("2.75rem");
  const on = rule(".chip:has(input:checked)");
  expect(prop(on, "background")).toBe("var(--gold)");
  expect(prop(on, "color")).toBe("var(--on-gold)");
});

test("AC-3: ラジオは見えなくする (display: none にしない)。焦点はチップに輪で出す", () => {
  const i = rule(".chip input");
  expect(prop(i, "position")).toBe("absolute");
  expect(prop(i, "opacity")).toBe("0");
  expect(prop(i, "display")).toBeNull();
  expect(prop(rule(".chip:has(input:focus-visible)"), "outline")).toBe("2px solid var(--gold)");
});

test("AC-4: design-system.md の「部品」にチップが書いてある", () => {
  expect(readFileSync("docs/design-system.md", "utf8")).toContain("`.chip`");
});

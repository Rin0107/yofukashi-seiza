// @vitest-environment happy-dom
// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 吹き出しの時間が「1 分前」で、一言を書いた時刻に読める。見本は「1分前から」(いつから起きているか)。
import { afterEach, expect, test } from "vitest";
import { ago } from "../../../src/ago";
import { bubble, click, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

test("AC-1: 「N分前から」「N時間前から」。1 分未満は「いま」のまま", () => {
  expect(ago(-1)).toBe("いま");
  expect(ago(59_999)).toBe("いま");
  expect(ago(60_000)).toBe("1分前から");
  expect(ago(59 * 60_000)).toBe("59分前から");
  expect(ago(3_600_000)).toBe("1時間前から");
  expect(ago(7_300_000)).toBe("2時間前から");
});
test("AC-2: 吹き出しに「近畿· 5分前から」", async () => {
  setup();
  const el = await render();
  await click(star(el, "s-kinki"));
  expect(bubble(el)?.querySelector(".bubble-meta")?.textContent).toContain("近畿· 5分前から");
});

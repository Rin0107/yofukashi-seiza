// @vitest-environment happy-dom
// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: 星が平らな灰色の丸だけ。見本 (案 D) は金色の星に光のにじみ、自分の星は白く光り、一言のある星には少し離れた細い輪。
import { afterEach, expect, test } from "vitest";
import { render, setup, star, teardown } from "./app-harness";
import { prop, rule } from "./css";

afterEach(teardown);

test("AC-1: ほかの人の星 (.star) は金色 (--gold) で、まわりに光のにじみ (--gold-glow の box-shadow)", () => {
  const r = rule(".star");
  expect(prop(r, "background")).toBe("var(--gold)");
  expect(prop(r, "box-shadow")).toMatch(
    /^0 0 calc\(10px \* var\(--size\)\) calc\(2px \* var\(--size\)\) var\(--gold-glow\)$/,
  );
});

test("AC-2: 自分の星の点 (.star[data-self]::before) は白 (--self-star) で、白い光 (--self-glow)", () => {
  const r = rule(".star[data-self]::before");
  expect(prop(r, "background")).toBe("var(--self-star)");
  expect(prop(r, "box-shadow")).toContain("var(--self-glow)");
});

test("AC-3: 一言のある星の輪は、星から少し離れた細い金色の円 (::after、inset -4px)", () => {
  const r = rule(".star[data-word]::after");
  expect(prop(r, "content")).toBe('""');
  expect(prop(r, "position")).toBe("absolute");
  expect(prop(r, "inset")).toBe("-5px");
  expect(prop(r, "border-radius")).toBe("50%");
  expect(prop(r, "border")).toBe("1px solid var(--gold)");
  expect(prop(r, "opacity")).toBe("0.8");
  expect(prop(r, "pointer-events")).toBe("none");
  expect(prop(rule(".star[data-word]"), "box-shadow")).toBeNull();
});

test("AC-4: 星は今までどおり、明るさの段 (data-tier) と大きさ (--size) を持ち、一言のある星に data-word", async () => {
  setup();
  const el = await render();
  const kinki = star(el, "s-kinki") as HTMLElement;
  expect(kinki.hasAttribute("data-word")).toBe(true);
  expect(kinki.style.getPropertyValue("--size")).not.toBe("");
  // 関東から見て、東北はとなり (2)・どこかは遠い (3)
  expect(star(el, "s-doko")?.getAttribute("data-tier")).toBe("3");
  expect(star(el, "s-touhoku")?.getAttribute("data-tier")).toBe("2");
});

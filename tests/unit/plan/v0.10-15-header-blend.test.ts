// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8 [design]: 夜の見出しの後ろのぼかしが、空のグラデーションと合わず、明るい帯に見える。見本に帯はない。
// 見出しの後ろには、空とまったく同じグラデーションを画面の大きさで敷き、下へ向けて消す。色が同じなので帯に見えず、星だけが見出しの下で消える。
import { expect, test } from "vitest";
import { prop, rule } from "./css";

const sp = (v: string | null) => (v ?? "").replace(/\s+/g, " ");

test("AC-1: 見出し自体に地はなく、::before が空と同じグラデーションを画面の大きさで敷く", () => {
  expect(prop(rule(".sky-header"), "background")).toBeNull();
  const b = rule(".sky-header::before");
  expect(prop(b, "content")).toBe('""');
  expect(prop(b, "position")).toBe("absolute");
  expect(prop(b, "inset")).toBe("0");
  expect(prop(b, "z-index")).toBe("-1");
  expect(sp(prop(b, "background-image"))).toBe(sp(prop(rule(".sky"), "background")));
  expect(prop(b, "background-size")).toBe("100vw 100dvh");
  expect(prop(b, "background-repeat")).toBe("no-repeat");
  expect(prop(b, "pointer-events")).toBe("none");
});
test("AC-2: 下へ向けて消える", () => {
  expect(prop(rule(".sky-header::before"), "mask-image")).toBe("linear-gradient(#000 60%, transparent)");
});
test("AC-3: 昼も、昼の空と同じグラデーション", () => {
  expect(prop(rule('[data-sky="day"] .sky-header'), "background")).toBeNull();
  expect(sp(prop(rule('[data-sky="day"] .sky-header::before'), "background-image"))).toBe(
    sp(prop(rule('[data-sky="day"] .sky'), "background")),
  );
});

// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3: 見た目が見本 (ui-mock.html の案 D まばらな空) から大きく外れている。design-system.md も雛形の空欄 (<!--) のまま。
// 先に見本の色・字・角を :root の変数にして、design-system.md に写す。部品はこのあとの task で変数を使う。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { prop, rule } from "./css";
import { rootVars, squash } from "./v0.5-tokens";

/** 見本 (案 D) から取った値。 */
export const TOKENS: Record<string, string> = {
  "--night": "#0b1026",
  "--sky-top": "#18203a",
  "--sky-bottom": "#0a0d1a",
  "--ink": "#e6e8f4",
  "--muted": "#9aa3c7",
  "--gold": "#f2d9a0",
  "--gold-glow": "rgba(242, 217, 160, 0.35)",
  "--on-gold": "#121528",
  "--self-star": "#ffffff",
  "--self-glow": "rgba(255, 255, 255, 0.45)",
  "--glass": "rgba(230, 232, 244, 0.12)",
  "--glass-line": "rgba(230, 232, 244, 0.2)",
  "--field": "#1a2040",
  "--pop": "#1e2340",
  "--day-top": "#6f9dd3",
  "--day-mid": "#9dbee4",
  "--day-low": "#cadcef",
  "--day-bottom": "#e2ebf5",
  "--day-ink": "#13233d",
  "--day-muted": "#4e6890",
  "--day-accent": "#2a4a7a",
  "--day-glass": "rgba(255, 255, 255, 0.82)",
  "--day-field": "#f4f8fc",
  "--cloud-self": "#fff6e4",
  "--cloud-self-glow": "rgba(255, 196, 120, 0.55)",
  "--r-pill": "999px",
  "--r-card": "12px",
};

test("AC-1: :root に見本の色・角の変数が、この値である", () => {
  const v = rootVars();
  for (const [k, want] of Object.entries(TOKENS)) expect(squash(v[k]), k).toBe(squash(want));
});

test("AC-2: 字は 2 つ。本文は丸ゴシック、見出しは明朝。どれも端末の字 (外から読まない)", () => {
  const v = rootVars();
  expect(v["--font-body"]).toMatch(/^"zen maru gothic",/);
  expect(v["--font-body"]).toMatch(/sans-serif$/);
  expect(v["--font-title"]).toMatch(/^"shippori mincho b1",/);
  expect(v["--font-title"]).toMatch(/serif$/);
  const css = readFileSync("src/style.css", "utf8");
  expect(css).not.toMatch(/@import|@font-face|url\(\s*["']?https?:/);
  expect(readFileSync("index.html", "utf8")).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
});

test("AC-3: body は本文の字、h1・h2 は見出しの字を使う", () => {
  expect(prop(rule("body"), "font-family")).toBe("var(--font-body)");
  expect(prop(rule("h1"), "font-family")).toBe("var(--font-title)");
  expect(prop(rule("h2"), "font-family")).toBe("var(--font-title)");
});

test("AC-4: design-system.md に空欄 (<!--) がなく、変数の名前と字の名前が全部書いてある", () => {
  const md = readFileSync("docs/design-system.md", "utf8");
  expect(md).not.toContain("<!--");
  for (const k of [...Object.keys(TOKENS), "--font-body", "--font-title"]) expect(md, k).toContain(k);
  expect(md).toContain("Zen Maru Gothic");
  expect(md).toContain("Shippori Mincho B1");
});

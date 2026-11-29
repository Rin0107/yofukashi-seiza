// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// ホーム画面に追加したときの名前と色 (manifest・index.html)。名前は「夜ふかし星座」、色は夜の空 #0b1026。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("AC-1: manifest の名前は「夜ふかし星座」、短い名前は「夜ふかし」、色は #0b1026", () => {
  const m = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")) as Record<string, unknown>;
  expect(m.name).toBe("夜ふかし星座");
  expect(m.short_name).toBe("夜ふかし");
  expect(m.background_color).toBe("#0b1026");
  expect(m.theme_color).toBe("#0b1026");
});

test("AC-2: index.html の title・apple-mobile-web-app-title は「夜ふかし星座」、theme-color は #0b1026", () => {
  const h = readFileSync("index.html", "utf8");
  expect(h).toContain("<title>夜ふかし星座</title>");
  expect(h).toContain('<meta name="apple-mobile-web-app-title" content="夜ふかし星座" />');
  expect(h).toContain('<meta name="theme-color" content="#0b1026" />');
});

test("AC-3: 画面は端末の切り欠きを避ける: style.css に env(safe-area-inset-top) と env(safe-area-inset-bottom)", () => {
  const css = readFileSync("src/style.css", "utf8");
  expect(css).toContain("env(safe-area-inset-top)");
  expect(css).toContain("env(safe-area-inset-bottom)");
});

// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: フォントが端末任せのゴシックで、見本の丸ゴシック (Zen Maru Gothic) の柔らかさがない。
// 外から読まない (CSP font-src 'self')。OFL の @fontsource/zen-maru-gothic を repo の依存にして、自分の配信から出す。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { dependencies: Record<string, string> };
const main = readFileSync("src/main.tsx", "utf8");
const md = readFileSync("docs/design-system.md", "utf8");

test("AC-1: 依存に @fontsource/zen-maru-gothic を版を固定して入れる", () => {
  expect(pkg.dependencies["@fontsource/zen-maru-gothic"]).toMatch(/^\d+\.\d+\.\d+$/);
});

test("AC-2: main.tsx が 400・500・700 の太さを、style.css より先に読む", () => {
  for (const w of ["400", "500", "700"])
    expect(main).toContain(`import "@fontsource/zen-maru-gothic/${w}.css";`);
  expect(main.indexOf("@fontsource/zen-maru-gothic/400.css")).toBeLessThan(main.indexOf('"./style.css"'));
});

test("AC-3: design-system.md に、書体は repo に置いた Zen Maru Gothic (@fontsource) と書く", () => {
  expect(md).toContain("@fontsource/zen-maru-gothic");
});

// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 雛形 (服のアプリ) の画面の側を片付ける: 天気・おすすめ・写真の縮小・パスキーのログインは、このアプリでは使わない (ログインなし)。
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";

const src = (f: string) => readFileSync(f, "utf8");
const all = () =>
  readdirSync("src", { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && /\.(ts|tsx)$/.test(d.name) && !d.parentPath.includes("worker"))
    .map((d) => `${d.parentPath}/${d.name}`);

test("AC-1: src/weather.ts・recommend.ts・shrink.ts・passkey.ts と、そのテストがない", () => {
  for (const f of ["src/weather.ts", "src/recommend.ts", "src/shrink.ts", "src/passkey.ts"])
    expect(existsSync(f), f).toBe(false);
  for (const f of [
    "tests/unit/weather.test.ts",
    "tests/unit/recommend.test.ts",
    "tests/unit/shrink.test.ts",
    "spec/recommend.smt2",
  ])
    expect(existsSync(f), f).toBe(false);
});

test("AC-2: 画面のコードに、服・天気・パスキーの名残がない", () => {
  for (const f of all()) {
    const s = src(f);
    expect(s, f).not.toMatch(/open-meteo|@simplewebauthn\/browser|clothes|outfit|KIND_NAMES|warmth/);
  }
});

test("AC-3: 画面から呼ぶ API は hello・sky・word だけ (src/client.ts)", () => {
  const s = src("src/client.ts");
  const paths = [...s.matchAll(/call(?:<[^>]*>)?\(\s*["'`]([a-z/]+)/g)].map((m) => m[1]).sort();
  expect([...new Set(paths)]).toEqual(["hello", "sky", "word"]);
});

test("AC-4: DATA.md の「外への通信」と「ブラウザの中だけ」が今の形 (天気の通信はない。合言葉・同意・地方・非表示)", () => {
  const d = src("DATA.md");
  expect(d).not.toContain("open-meteo");
  expect(d).not.toContain(":city");
  for (const k of [
    "yofukashi-seiza:key",
    "yofukashi-seiza:agreed",
    "yofukashi-seiza:region",
    "yofukashi-seiza:hidden",
  ])
    expect(d, k).toContain(k);
});

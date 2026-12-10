// 計画 v0.6 の受け入れテスト (v0.5 の #84・#85 を引き継いだ) (wk が sha256 で固定する。変えない)
// README・docs/ を今のアプリ (ログインなしの星と一言) に合わせる。雛形の服・パスキー・天気の説明は、公開の repo で利用者を誤らせる。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const read = (f: string) => readFileSync(f, "utf8");
const OLD = /服|コーデ|パスキー|passkey|clothes|outfit|写真|天気|Open-Meteo|気温/i;

test("AC-1: README.md に雛形の説明がなく、使い方の空欄 (<!-- -->) もない", () => {
  const r = read("README.md");
  expect(r).not.toMatch(OLD);
  expect(r).not.toContain("<!--");
  expect(r).toContain("ログインはいりません");
});

test("AC-2: docs/architecture.md と docs/runbook.md に、ログイン・服・天気の API と手順がない", () => {
  for (const f of ["docs/architecture.md", "docs/runbook.md"]) {
    const s = read(f);
    expect(s, f).not.toMatch(/\/api\/(auth|me|clothes|outfits|export|account)\b/);
    expect(s, f).not.toMatch(/服|コーデ|simplewebauthn|天気/);
  }
  const a = read("docs/architecture.md");
  for (const api of ["`/api/hello`", "`/api/sky`", "`/api/word`"]) expect(a, api).toContain(api);
});

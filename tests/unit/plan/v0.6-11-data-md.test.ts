// 計画 v0.6 の受け入れテスト (v0.5 の #84・#85 を引き継いだ) (wk が sha256 で固定する。変えない)
// 評価 3 [security]: DATA.md が「ログインがあり」・__Host-sid の Cookie・アカウントの削除を載せたままで、今のアプリと合わない。
// ログインの 4 つの表は migrations/ (守りの部分) にあるので消せない。「使わない (書き込む道がない)」と正直に書く。
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const d = () => readFileSync("DATA.md", "utf8");

test("AC-1: ログインなしで、Cookie を使わない", () => {
  const s = d();
  expect(s).toContain("ログインなし");
  expect(s).not.toContain("ログインがあり");
  expect(s).not.toContain("__Host-sid");
  expect(s).toContain("Cookie は使わない");
  expect(s).not.toContain("アカウントと全データを消す");
});

test("AC-2: 合言葉そのものはサーバーに残さない", () => {
  expect(d()).toContain("合言葉そのものはサーバーに残さない");
});

test("AC-3: ログインの 4 つの表は、行ごとに「使わない」と書く", () => {
  const lines = d().split("\n");
  for (const t of ["users", "passkeys", "challenges", "logins"]) {
    const line = lines.find((l) => l.includes("`" + t + "`"));
    expect(line, t).toBeDefined();
    expect(line, t).toContain("使わない");
  }
});

test("AC-4: 地方はサーバーに送る (星と一緒)、と書く", () => {
  expect(d()).toMatch(/選んだ地方[^\n]*星を灯すときに送る/);
});

// 計画 v0.10 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 8: 空を読んでいる間から人数に変わるとき、見出しの行がずれて日時が上下に動く (古い e2e の header-wide AC-2 が 8 回中 3 回落ちる)。
// 読み込み中と、人数が出たあとで、日時 (.clock) の高さは同じ。時刻は固定して測る。
import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 360, height: 740 }, timezoneId: "Asia/Tokyo" });

async function start(page: Page) {
  await page.goto("./");
  await page.getByRole("checkbox", { name: "利用規約とプライバシーポリシーに同意する" }).check();
  await page.getByRole("button", { name: "はじめる" }).click();
}
const clockY = async (page: Page) => {
  const b = await page.locator("header time.clock").boundingBox();
  if (b === null) throw new Error("日時が見えない");
  return b.y;
};

for (const [name, at] of [
  ["夜 2:14", "2026-12-23T02:14:00+09:00"],
  ["昼 12:34", "2026-12-23T12:34:00+09:00"],
] as const) {
  test(`AC-1: ${name}: 読み込み中と人数が出たあとで、日時の高さが 1px も動かない`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(at));
    let release = () => {};
    const gate = new Promise<void>((r) => (release = r));
    await page.route("**/api/sky", async (r) => {
      await gate;
      await r.fulfill({ status: 200, json: { count: 3, stars: [] } });
    });
    await start(page);
    await expect(page.getByText("空を読んでいます…")).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const before = await clockY(page);
    release();
    await expect(page.locator("header .count")).toHaveText("3");
    expect(Math.abs((await clockY(page)) - before)).toBeLessThan(1);
  });
}

// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3: デスクトップで、上の人数と ⚙ が中央寄せの狭い幅にあり、全幅の空と揃っていない。
// 見本 (案 D): 人数は左、日時は右。見出しは画面の幅いっぱい (左右 16px あけて)、⚙ は右上。
import { expect, test, type Page } from "@playwright/test";

async function start(page: Page) {
  await page.goto("./");
  await page.getByRole("checkbox", { name: "利用規約とプライバシーポリシーに同意する" }).check();
  await page.getByRole("button", { name: "はじめる" }).click();
  await expect(page.locator("[data-self]")).toBeVisible();
}

for (const width of [360, 1280]) {
  test(`AC-1: 幅 ${String(width)}px で、見出しは画面いっぱい。数は左の端、⚙ は右の端`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await start(page);
    const header = await page.locator("header.sky-header").boundingBox();
    expect(header).not.toBeNull();
    expect(header?.x).toBeLessThanOrEqual(1);
    expect((header?.x ?? 0) + (header?.width ?? 0)).toBeGreaterThanOrEqual(width - 1);
    const count = await page.locator("header .count").boundingBox();
    expect(count?.x).toBeLessThanOrEqual(24);
    const gear = await page.getByRole("button", { name: "設定" }).boundingBox();
    expect((gear?.x ?? 0) + (gear?.width ?? 0)).toBeGreaterThanOrEqual(width - 24);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("AC-2: 日時 (.clock) は ⚙ に重ならず、数と同じ行", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await start(page);
  const clock = await page.locator("header time.clock").boundingBox();
  const gear = await page.getByRole("button", { name: "設定" }).boundingBox();
  const count = await page.locator("header .count").boundingBox();
  if (clock === null || gear === null || count === null) throw new Error("見えない");
  expect(clock.x + clock.width).toBeLessThanOrEqual(gear.x);
  expect(Math.abs(clock.y + clock.height - (count.y + count.height))).toBeLessThanOrEqual(8);
});

// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3 [design]: ◎ が入力欄の右に並んでいる。見本 (案 D) は、欄の上の右端に浮く丸いボタン。欄は左右いっぱい。
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 360, height: 740 } });

test("AC-1: 一言の欄は左右 16px まで広がり、◎ はその上の右端に浮く (重ならない)", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("checkbox", { name: "利用規約とプライバシーポリシーに同意する" }).check();
  await page.getByRole("button", { name: "はじめる" }).click();
  await expect(page.locator("[data-self]")).toBeVisible();
  const form = await page.locator('form[aria-label="ひとことを置く"]').boundingBox();
  const home = await page.getByRole("button", { name: "自分の星へ戻る" }).boundingBox();
  if (form === null || home === null) throw new Error("見えない");
  expect(form.x).toBeLessThanOrEqual(17);
  expect(form.x + form.width).toBeGreaterThanOrEqual(360 - 17);
  // ◎ は欄の上 (4px 以上あける)、右の端は欄の右の端とそろう (2px 以内)
  expect(home.y + home.height).toBeLessThanOrEqual(form.y - 4);
  expect(Math.abs(home.x + home.width - (form.x + form.width))).toBeLessThanOrEqual(2);
  expect(home.width).toBeGreaterThanOrEqual(44);
  expect(home.height).toBeGreaterThanOrEqual(44);
});

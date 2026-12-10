// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 3: 一言を置いたあと、「ひとことを消す」が横に入って入力欄が「ひとこ」まで縮み、送るボタンが次の行に落ちる (360px)。
// 「ひとことを消す」は入力欄の上の行の右に、小さな文字のボタンで出す。入力欄と送るボタンはいつも同じ 1 行。
import { expect, test } from "@playwright/test";

// 後片付け (成功でも失敗でも): テストが置いた一言を本番に残さない。
// 送り方は src/client.ts の stars.clearWord と同じ (DELETE /api/word、本文に合言葉 { key })。
test.afterEach(async ({ page }) => {
  await page
    .evaluate(async () => {
      const raw = localStorage.getItem("yofukashi-seiza:key");
      const key: unknown = raw === null ? "" : JSON.parse(raw);
      if (typeof key !== "string" || key === "") return;
      await fetch("/api/word", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      }).catch(() => undefined);
    })
    .catch(() => undefined);
});

test.use({ viewport: { width: 360, height: 740 } });

test("AC-1: 一言を置いたあとも、入力欄は 200px 以上で、送るボタンと同じ行。「ひとことを消す」は上の行", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("checkbox", { name: "利用規約とプライバシーポリシーに同意する" }).check();
  await page.getByRole("button", { name: "はじめる" }).click();
  await expect(page.locator("[data-self]")).toBeVisible();
  const form = page.locator('form[aria-label="ひとことを置く"]');
  await form.getByRole("textbox", { name: "ひとこと" }).fill("眠れない");
  await form.getByRole("button", { name: "置く" }).click();
  const clear = form.getByRole("button", { name: "ひとことを消す" });
  await expect(clear).toBeVisible();

  const input = await form.getByRole("textbox", { name: "ひとこと" }).boundingBox();
  const send = await form.getByRole("button", { name: "置く" }).boundingBox();
  const c = await clear.boundingBox();
  if (input === null || send === null || c === null) throw new Error("見えない");
  expect(input.width).toBeGreaterThanOrEqual(200);
  // 同じ行: 縦の真ん中が 4px 以内
  expect(Math.abs(input.y + input.height / 2 - (send.y + send.height / 2))).toBeLessThanOrEqual(4);
  // 消すボタンは入力欄より上の行
  expect(c.y + c.height).toBeLessThanOrEqual(input.y);
  expect(send.x + send.width).toBeLessThanOrEqual(360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

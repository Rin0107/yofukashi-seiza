// 計画 v0.4 の受け入れテスト (wk が sha256 で固定する。変えない)
// スマホ幅 360px で、はみ出さない・重ならない (評価 2: 360px で ⚙ が失敗の文に重なる)。
import { expect, test, type Locator, type Page } from "@playwright/test";

test.use({ viewport: { width: 360, height: 740 } });

type Box = { x: number; y: number; width: number; height: number };
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const box = async (l: Locator) => {
  const b = await l.boundingBox();
  if (b === null) throw new Error("見えない");
  return b;
};
/** 要素の中の文字だけの四角 (子のボタンを除く)。 */
const textBoxes = (l: Locator) =>
  l.evaluate((el) => {
    const out: Box[] = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n !== null; n = walk.nextNode()) {
      if (n.parentElement?.closest("button") || (n.textContent ?? "").trim() === "") continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const q of r.getClientRects()) out.push({ x: q.x, y: q.y, width: q.width, height: q.height });
    }
    return out;
  });
const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

async function start(page: Page) {
  await page.goto("./");
  await page.getByRole("checkbox", { name: "利用規約とプライバシーポリシーに同意する" }).check();
  await page.getByRole("button", { name: "はじめる" }).click();
}

test("AC-1: 同意の画面は 360px で横にはみ出さない", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("button", { name: "はじめる" })).toBeVisible();
  expect(await noSideScroll(page)).toBe(true);
});

test("AC-2: 空が読めないときの文は ⚙ に重ならない", async ({ page }) => {
  await page.route("**/api/sky", (r) => r.fulfill({ status: 500, json: { error: "失敗した" } }));
  await start(page);
  const alert = page.getByRole("alert");
  await expect(alert).toBeVisible();
  const gear = await box(page.getByRole("button", { name: "設定" }));
  for (const t of await textBoxes(alert)) expect(overlap(t, gear), JSON.stringify(t)).toBe(false);
  expect(await noSideScroll(page)).toBe(true);
});

test("AC-3: 一言の欄は画面の中にあり、◎ と重ならない。◎ と ⚙ は 44px 以上", async ({ page }) => {
  await start(page);
  const form = page.locator('form[aria-label="ひとことを置く"]');
  await expect(form).toBeVisible();
  const f = await box(form);
  const home = await box(page.getByRole("button", { name: "自分の星へ戻る" }));
  const gear = await box(page.getByRole("button", { name: "設定" }));
  expect(overlap(f, home)).toBe(false);
  expect(f.x).toBeGreaterThanOrEqual(0);
  expect(f.x + f.width).toBeLessThanOrEqual(360);
  expect(f.y + f.height).toBeLessThanOrEqual(740);
  for (const b of [home, gear]) {
    expect(b.width).toBeGreaterThanOrEqual(44);
    expect(b.height).toBeGreaterThanOrEqual(44);
  }
  expect(await noSideScroll(page)).toBe(true);
});

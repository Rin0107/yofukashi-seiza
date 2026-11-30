// 計画 v0.5 の受け入れテスト (wk が sha256 で固定する。変えない)
// 体験の核を、本物のサーバー (wrangler dev、またはプレビューの BASE_URL) で最後まで通す。
// 評価 3 (2026-12-01): 今も体験の核の e2e がない。評価 2 (2026-11-29): e2e が守りの smoke だけで、GET /api/sky の 401 で空が出ないのに全部通っていた。
import { expect, test, type Page } from "@playwright/test";

async function start(page: Page) {
  await page.goto("./");
  await page.getByRole("checkbox", { name: "利用規約とプライバシーポリシーに同意する" }).check();
  await page.getByRole("button", { name: "はじめる" }).click();
}

test("AC-1: 同意して始めると、自分の星が灯り、起きている人の数が出る。失敗の知らせは出ない", async ({
  page,
}) => {
  await start(page);
  await expect(page.locator("[data-self]")).toBeVisible();
  await expect(page.locator(".sky-header")).toContainText(
    /今 \d+ 人起きてる|\d+ 人が起きています|\d+ 人がいます/,
  );
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("AC-2: 一言を置くと、わたしの吹き出しに出て、ほかの端末の空 (GET /api/sky) でも読める", async ({
  page,
  browser,
}) => {
  await start(page);
  const word = `眠れない夜${String(Date.now() % 1000)}`;
  await page.getByRole("textbox", { name: "ひとこと" }).fill(word);
  await page.locator('form[aria-label="ひとことを置く"]').getByRole("button", { name: "置く" }).click();
  await expect(page.locator('[aria-label="ひとこと"] .bubble-word')).toHaveText(word);

  const other = await browser.newContext();
  const p2 = await other.newPage();
  await start(p2);
  await expect(p2.locator("[data-self]")).toBeVisible();
  const res = await p2.request.get("api/sky");
  expect(res.status()).toBe(200);
  const sky = (await res.json()) as { count: number; stars: { word: string | null }[] };
  expect(sky.count).toBeGreaterThanOrEqual(2);
  expect(sky.stars.map((s) => s.word)).toContain(word);
  await other.close();
});

test("AC-3: 個人が分かる一言は、送らずに止まる", async ({ page }) => {
  await start(page);
  await expect(page.locator("[data-self]")).toBeVisible();
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/word")) sent.push(r.method());
  });
  await page.getByRole("textbox", { name: "ひとこと" }).fill("090-1234-5678 に電話して");
  await page.locator('form[aria-label="ひとことを置く"]').getByRole("button", { name: "置く" }).click();
  await expect(page.getByRole("alert")).toHaveText("個人が分かることは書けません (電話番号)");
  expect(sent).toEqual([]);
});

test("AC-4: 使わないログインの API は本物のサーバーでも 404", async ({ request, baseURL }) => {
  const origin = new URL(baseURL ?? "http://localhost:8787").origin;
  for (const p of ["api/auth/register/options", "api/auth/login/options"]) {
    const r = await request.post(p, { data: {}, headers: { Origin: origin } });
    expect(r.status(), p).toBe(404);
  }
  expect((await request.get("api/me")).status()).toBe(404);
});

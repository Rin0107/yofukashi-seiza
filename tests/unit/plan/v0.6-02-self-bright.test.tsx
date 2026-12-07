// @vitest-environment happy-dom
// 計画 v0.6 の受け入れテスト (wk が sha256 で固定する。変えない)
// 評価 4 [design]: 自分の星が白から灰色に変わって灯っていない。自分の地方が「どこか」だと、自分も「遠い」(3) になって暗くなる。
// 自分の星は地方によらず、いつも data-tier="1" (いちばん明るい)。
import { afterEach, expect, test } from "vitest";
import { click, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

test("AC-1: 地方が「どこか」でも、自分の星は data-tier=1", async () => {
  const w = setup();
  localStorage.setItem("yofukashi-seiza:region", JSON.stringify(""));
  w.routes.hello = () => [200, { id: "me", arrivedAt: Date.now() - 600_000, region: "" }];
  w.sky = { count: 4, stars: w.sky.stars.map((s) => (s.id === "me" ? { ...s, region: "" } : s)) };
  const el = await render();
  expect(star(el, "me")?.getAttribute("data-tier")).toBe("1");
  expect(star(el, "me")?.style.opacity).toBe("");
});

test("AC-2: ほかの星を押したあとも、自分の星は data-tier=1 のまま", async () => {
  const w = setup();
  localStorage.setItem("yofukashi-seiza:region", JSON.stringify(""));
  w.routes.hello = () => [200, { id: "me", arrivedAt: Date.now() - 600_000, region: "" }];
  const el = await render();
  await click(star(el, "s-kinki"));
  expect(star(el, "me")?.getAttribute("data-tier")).toBe("1");
  expect(star(el, "me")?.style.opacity).toBe("");
});

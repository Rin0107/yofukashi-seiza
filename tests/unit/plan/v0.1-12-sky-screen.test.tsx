// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 空の画面 (src/Sky.tsx): 開いた瞬間に自分の星が真ん中に灯り、今起きている人の数とまばらな星が見える (体験の核 1・2)。
// 明るさは地方の距離の 3 段 (data-tier)、大きさは来た時間 (--size)。一言のある星には細い輪 (data-word)。
import { afterEach, expect, test } from "vitest";
import { starSize } from "../../../src/sky";
import { MIN, NOW, render, setup, star, teardown } from "./app-harness";

afterEach(teardown);

test("AC-1: 開くと合言葉・地方・版で hello を呼び、上に「214 人が起きています」", async () => {
  const w = setup();
  const el = await render();
  const hello = w.calls.find((c) => c.startsWith("POST hello")) as string;
  const body = JSON.parse(hello.slice("POST hello ".length)) as Record<string, unknown>;
  expect(body.region).toBe("関東");
  expect(body.terms).toBe(1);
  expect(body.key).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(w.calls).toContain("GET sky");
  expect(el.querySelector("header")?.textContent).toContain("214 人が起きています");
});

test("AC-2: 星はボタン (button[data-star])。自分の星には data-self と「わたしの星」の名前", async () => {
  setup();
  const el = await render();
  expect([...el.querySelectorAll("[data-star]")].map((s) => s.getAttribute("data-star")).sort()).toEqual(
    ["me", "s-doko", "s-kinki", "s-touhoku"].sort(),
  );
  const me = star(el, "me") as HTMLElement;
  expect(me.tagName).toBe("BUTTON");
  expect(me.hasAttribute("data-self")).toBe(true);
  expect(me.getAttribute("aria-label")).toBe("わたしの星");
  expect(star(el, "s-kinki")?.hasAttribute("data-self")).toBe(false);
  expect(star(el, "s-kinki")?.getAttribute("aria-label")).toBe("近畿の星");
  expect(star(el, "s-doko")?.getAttribute("aria-label")).toBe("どこかの星");
});

test("AC-3: 明るさの 3 段: 自分 (関東) から見て、関東 1・東北 2・近畿 3・どこか 3", async () => {
  setup();
  const el = await render();
  expect(star(el, "me")?.getAttribute("data-tier")).toBe("1");
  expect(star(el, "s-touhoku")?.getAttribute("data-tier")).toBe("2");
  expect(star(el, "s-kinki")?.getAttribute("data-tier")).toBe("3");
  expect(star(el, "s-doko")?.getAttribute("data-tier")).toBe("3");
});

test("AC-4: 大きさ (--size) は starSize(来た時刻, 今)。一言のある星だけ data-word", async () => {
  setup();
  const el = await render();
  expect(Number(star(el, "s-kinki")?.style.getPropertyValue("--size"))).toBeCloseTo(
    starSize(NOW - 5 * MIN, NOW),
    2,
  );
  expect(Number(star(el, "s-touhoku")?.style.getPropertyValue("--size"))).toBeCloseTo(
    starSize(NOW - 90 * MIN, NOW),
    2,
  );
  expect(star(el, "s-kinki")?.hasAttribute("data-word")).toBe(true);
  expect(star(el, "s-touhoku")?.hasAttribute("data-word")).toBe(false);
});

test("AC-5: 人が多い夜は見える星を 150 個に間引く。数は本当の人数", async () => {
  const w = setup();
  w.sky = {
    count: 300,
    stars: Array.from({ length: 300 }, (_, i) => ({
      id: `s${i}`,
      region: "関東",
      word: null,
      arrivedAt: NOW - i * 1000,
    })),
  };
  const el = await render();
  expect(el.querySelectorAll("[data-star]").length).toBe(150);
  expect(el.querySelector("header")?.textContent).toContain("300 人が起きています");
});

test("AC-6: sky が自分の星を返さなくても、自分の星は真ん中に出る", async () => {
  const w = setup();
  w.sky = { count: 1, stars: [] };
  const el = await render();
  expect(star(el, "me")).not.toBeNull();
});

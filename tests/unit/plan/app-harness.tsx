// 計画 v0.1 の受け入れテストが使う、App を描く道具 (wk が sha256 で固定する。変えない)
// 使う側のテストは先頭に `// @vitest-environment happy-dom` を書く。
import { act } from "react";
import { createRoot } from "react-dom/client";
import { vi } from "vitest";
import { App } from "../../../src/App";

export type Handler = (method: string, body: unknown) => [number, unknown];

/** 2026-11-28 02:00 (日本時間、夜) の 10 分前に来た自分と、ほかの 3 人。 */
export const NOW = Date.UTC(2026, 10, 27, 17, 0);
export const MIN = 60_000;
export const ME = { id: "me", region: "関東", word: null, arrivedAt: NOW - 10 * MIN };
export const OTHERS = [
  { id: "s-kinki", region: "近畿", word: "レポート終わらない", arrivedAt: NOW - 5 * MIN },
  { id: "s-touhoku", region: "東北", word: null, arrivedAt: NOW - 90 * MIN },
  { id: "s-doko", region: "", word: "夜勤おわった", arrivedAt: NOW - 30 * MIN },
];

export interface World {
  routes: Record<string, Handler>;
  calls: string[];
  sky: { count: number; stars: typeof OTHERS };
}

/** 同意済み (版 1・関東) の端末として始める。agreed: false なら初めての人。 */
export function setup(o: { agreed?: boolean; at?: number } = {}): World {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  vi.setSystemTime(o.at ?? NOW);
  if (o.agreed !== false) {
    localStorage.setItem("yofukashi-seiza:agreed", "1");
    localStorage.setItem("yofukashi-seiza:region", JSON.stringify("関東"));
  }
  const world: World = {
    calls: [],
    sky: { count: 214, stars: [ME, ...OTHERS] },
    routes: {
      hello: () => [200, { id: ME.id, arrivedAt: ME.arrivedAt, region: ME.region }],
      sky: () => [200, world.sky],
      word: () => [200, { ok: true }],
    },
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: { method?: string; body?: string }) => {
      const m = init?.method ?? "GET";
      const path = url.replace("/api/", "");
      world.calls.push(`${m} ${path}${init?.body ? " " + init.body : ""}`);
      const h = world.routes[path];
      const [status, body] = h
        ? h(m, init?.body ? JSON.parse(init.body) : undefined)
        : [404, { error: "見つからない" }];
      return new Response(JSON.stringify(body), { status });
    }),
  );
  return world;
}

export function teardown() {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  localStorage.clear();
  document.body.replaceChildren();
  document.documentElement.removeAttribute("data-sky");
}

export const settle = async () => {
  for (let i = 0; i < 8; i++) await act(async () => {});
};

export async function render(): Promise<HTMLElement> {
  const el = document.createElement("div");
  document.body.appendChild(el);
  await act(async () => createRoot(el).render(<App />));
  await settle();
  return el;
}

/** 時計を進める (setInterval・setTimeout も動く)。 */
export async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
  await settle();
}

export async function click(el: Element | null | undefined) {
  if (!el) throw new Error("押すものがない");
  await act(async () => (el as HTMLElement).click());
  await settle();
}

/** React の制御された入力欄に文字を入れる。 */
export async function type(el: Element | null | undefined, text: string) {
  if (!el) throw new Error("入力欄がない");
  const input = el as HTMLInputElement;
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input) as object, "value")?.set;
  await act(async () => {
    setter?.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await settle();
}

/** 空 ([aria-label="空"]) を dx, dy だけドラッグする (pointerdown → pointermove → pointerup)。 */
export async function drag(root: Element, dx: number, dy: number) {
  const sky = root.querySelector('[aria-label="空"]') as HTMLElement;
  const ev = (type: string, x: number, y: number) =>
    new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, button: 0 });
  await act(async () => {
    sky.dispatchEvent(ev("pointerdown", 200, 300));
    sky.dispatchEvent(ev("pointermove", 200 + dx / 2, 300 + dy / 2));
    sky.dispatchEvent(ev("pointermove", 200 + dx, 300 + dy));
    sky.dispatchEvent(ev("pointerup", 200 + dx, 300 + dy));
  });
  await settle();
}

export const buttons = (root: Element) => [...root.querySelectorAll("button")];
export const button = (root: Element, text: string) =>
  buttons(root).find((b) => b.textContent?.trim() === text || b.getAttribute("aria-label") === text);
export const dialog = (name: string) => document.querySelector(`[role="dialog"][aria-label="${name}"]`);
/** 空の星 (button[data-star="<id>"])。 */
export const star = (root: Element, id: string) =>
  root.querySelector(`[data-star="${id}"]`) as HTMLElement | null;
/** 吹き出し ([aria-label="ひとこと"])。 */
export const bubble = (root: Element) => root.querySelector('[aria-label="ひとこと"]') as HTMLElement | null;

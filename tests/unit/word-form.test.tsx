// @vitest-environment happy-dom
// 一言を置く欄の、失敗のとき (受け入れテストで通らない道)。
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { WordForm } from "../../src/WordForm";

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

async function render(word: string | null, onWord = vi.fn()) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  await act(async () => createRoot(el).render(<WordForm word={word} onWord={onWord} />));
  return { el, onWord };
}

const press = async (b: Element | null) => {
  await act(async () => (b as HTMLButtonElement).click());
  for (let i = 0; i < 4; i++) await act(async () => {});
};

test("消すのに通信が失敗したら、理由のわからない失敗の文を出し、一言はそのまま", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Promise.reject(new TypeError("offline"))),
  );
  const { el, onWord } = await render("眠れない");
  await press([...el.querySelectorAll("button")].find((b) => b.textContent === "ひとことを消す") ?? null);
  expect(el.querySelector('[role="alert"]')?.textContent).toBe("送れなかった。通信をたしかめてください。");
  expect(onWord).not.toHaveBeenCalled();
});

test("消すのをサーバーが断ったら、その文を出す", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ error: "少し待ってください" }), { status: 429 })),
  );
  const { el, onWord } = await render("眠れない");
  await press([...el.querySelectorAll("button")].find((b) => b.textContent === "ひとことを消す") ?? null);
  expect(el.querySelector('[role="alert"]')?.textContent).toBe("少し待ってください");
  expect(onWord).not.toHaveBeenCalled();
});

test("一言がなければ「ひとことを消す」は出さない", async () => {
  const { el } = await render(null);
  expect([...el.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["置く"]);
});

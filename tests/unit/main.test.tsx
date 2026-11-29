// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

beforeEach(() => {
  vi.resetModules();
  document.body.replaceChildren();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ error: "ログインしていない" }), { status: 401 })),
  );
});
afterEach(() => vi.unstubAllGlobals());

test("#root に描く (初めてのときの同意の画面)", async () => {
  const root = document.createElement("div");
  root.id = "root";
  document.body.appendChild(root);
  await act(async () => {
    await import("../../src/main");
  });
  await act(async () => {});
  expect(document.querySelector("h1")?.textContent).toBe("夜ふかし星座");
  // 同意の前はサーバーに何も聞かない (me もログインも呼ばない)
  expect(fetch).not.toHaveBeenCalled();
});

test("#root がなければ止まる", async () => {
  await expect(import("../../src/main")).rejects.toThrow("#root がない");
});

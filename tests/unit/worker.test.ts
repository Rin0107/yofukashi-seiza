// Worker の入口を、通しで確かめる (D1 はテスト用の SQLite)。ログインはない。
import { beforeEach, describe, expect, test, vi } from "vitest";

import { MAX_BODY_BYTES, readJson } from "../../src/worker/api";
import worker, { route, type Env } from "../../src/worker/index";
import { fakeEnv } from "./fake-d1";

const ORIGIN = "https://closet.example.workers.dev";
const NOW = 1_800_000_000_000;
let env: Env;

beforeEach(() => {
  const f = fakeEnv();
  env = {
    ...f.env,
    ORIGIN,
    ASSETS: {
      fetch: async (r: Request) => new Response(`asset ${new URL(r.url).pathname}`),
    } as unknown as Fetcher,
  };
});

function req(
  method: string,
  path: string,
  opts: { body?: unknown; origin?: string | null; type?: string } = {},
) {
  const headers: Record<string, string> = {};
  if (opts.origin !== null) headers.Origin = opts.origin ?? ORIGIN;
  if (opts.body !== undefined) headers["Content-Type"] = opts.type ?? "application/json";
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers,
    body:
      opts.body === undefined
        ? undefined
        : typeof opts.body === "string"
          ? opts.body
          : JSON.stringify(opts.body),
  });
}

async function call(method: string, path: string, opts: Parameters<typeof req>[2] = {}) {
  const res = await worker.fetch(req(method, path, opts), env);
  return { res, body: (await res.json()) as Record<string, unknown> };
}

describe("入口", () => {
  test("/api/ の外は静的ファイルに守りのヘッダーを付けて返す", async () => {
    const res = await worker.fetch(new Request(`${ORIGIN}/a/b`), env);
    expect(await res.text()).toBe("asset /a/b");
    expect(res.headers.get("Content-Security-Policy")).toContain("default-src 'self'");
    expect(res.headers.get("Cache-Control")).toBeNull();
  });

  test("GET 以外は Origin が同じときだけ (ないとき・違うときは 403)", async () => {
    for (const origin of [null, "https://evil.example", "http://closet.example.workers.dev"]) {
      const { res, body } = await call("POST", "/api/hello", { origin, body: {} });
      expect(res.status).toBe(403);
      expect(body).toEqual({ error: "origin が違う" });
    }
    expect((await call("POST", "/api/hello", { body: {} })).res.status).toBe(400);
  });

  test("中で失敗すれば中身を出さず 500 (ログは固定の文だけ)", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    env.DB = {
      prepare: () => {
        throw new Error("secret detail");
      },
    } as never;
    const { res, body } = await call("GET", "/api/sky");
    expect(res.status).toBe(500);
    expect(body).toEqual({ error: "失敗した" });
    expect(err).toHaveBeenCalledWith("api: 処理に失敗した");
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    err.mockRestore();
  });
});

describe("道", () => {
  test("知らない道・深すぎる道は 404 で、Cookie を出さない", async () => {
    for (const [m, p] of [
      ["GET", "/api/nope"],
      ["GET", "/api/items/a/photo/x"],
      ["GET", "/api/items/a"],
      ["PUT", "/api/items"],
      ["POST", "/api/me"],
    ] as const) {
      const { res, body } = await call(m, p, m === "GET" ? {} : { body: {} });
      expect(res.status, `${m} ${p}`).toBe(404);
      expect(body).toEqual({ error: "見つからない" });
      expect(res.headers.get("Set-Cookie")).toBeNull();
    }
  });
});

describe("本文", () => {
  test("JSON でなければ・上限を超えれば・壊れていれば null。上限ちょうどは読む", async () => {
    const mk = (body: string, type = "application/json") =>
      new Request(ORIGIN, { method: "POST", body, headers: { "Content-Type": type } });
    expect(await readJson(mk('{"a":1}'))).toEqual({ a: 1 });
    expect(await readJson(mk('{"a":1}', "text/plain"))).toBeNull();
    expect(await readJson(new Request(ORIGIN, { method: "POST", body: "{}" }))).toBeNull();
    expect(await readJson(new Request(ORIGIN, { method: "POST" }))).toBeNull();
    expect(await readJson(mk("{"))).toBeNull();
    const at = `"${"a".repeat(MAX_BODY_BYTES - 2)}"`;
    expect(await readJson(mk(at))).toBe("a".repeat(MAX_BODY_BYTES - 2));
    expect(await readJson(mk(`"${"a".repeat(MAX_BODY_BYTES - 1)}"`))).toBeNull();
  });
  test("route は時刻を受け取る", async () => {
    expect((await route(req("GET", "/api/sky"), env, NOW)).status).toBe(200);
  });
});

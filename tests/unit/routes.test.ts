// API の道と答えの形を細かく確かめる (ミューテーションで見つけた抜けを埋める)。
import { describe, expect, test } from "vitest";

import { handleApi, routeKey } from "../../src/worker/api";
import worker, { type Env } from "../../src/worker/index";
import { Store } from "../../src/worker/db";
import { fakeEnv } from "./fake-d1";

const ORIGIN = "https://closet.example.workers.dev";

function makeEnv(): Env {
  const f = fakeEnv();
  return { ...f.env, ORIGIN, ASSETS: { fetch: async () => new Response("asset") } as unknown as Fetcher };
}

test("routeKey: ID を :id に。形の違う ID は null", () => {
  expect(routeKey("GET", "items")).toBe("GET items");
  expect(routeKey("GET", "items/abc/photo")).toBe("GET items/:id/photo");
  expect(routeKey("DELETE", "items/abc")).toBe("DELETE items/:id");
  expect(routeKey("GET", "items/a.b")).toBeNull();
});

describe("道と答えの形", () => {
  test("答えは JSON (charset つき)。知らない道は「見つからない」", async () => {
    const env = makeEnv();
    const res = await worker.fetch(new Request(`${ORIGIN}/api/nope`), env);
    expect(res.status).toBe(404);
    expect(res.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
    expect(await res.json()).toEqual({ error: "見つからない" });
  });

  test("GET は Origin がなくても通る (読むだけ)。ログインの道はない (404)", async () => {
    const env = makeEnv();
    expect((await worker.fetch(new Request(`${ORIGIN}/api/sky`), env)).status).toBe(200);
    for (const p of [
      "auth/register/options",
      "auth/login/options",
      "auth/register/verify",
      "auth/login/verify",
      "auth/logout",
      "me",
      "account",
    ]) {
      expect((await worker.fetch(new Request(`${ORIGIN}/api/${p}`), env)).status, p).toBe(404);
    }
  });

  test("handleApi: 道がなければ「見つからない」、形の違う ID は 400", async () => {
    const store = new Store(makeEnv());
    const nf = await handleApi(new Request(`${ORIGIN}/api/nope`), "nope", store, "u", 0);
    expect(nf.status).toBe(404);
    expect(await nf.json()).toEqual({ error: "見つからない" });
    for (const id of ["a.b", ".ab", "ab.", "x".repeat(65)]) {
      const r = await handleApi(new Request(ORIGIN, { method: "DELETE" }), `items/${id}`, store, "u", 0);
      expect(r.status, id).toBe(400);
      expect(await r.json()).toEqual({ error: "ID の形が違う" });
    }
    const ok = await handleApi(
      new Request(ORIGIN, { method: "DELETE" }),
      `items/${"x".repeat(64)}`,
      store,
      "u",
      0,
    );
    expect(ok.status).toBe(404);
  });
});

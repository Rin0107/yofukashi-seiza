import { afterEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";
import { ApiError, call, stars } from "../../src/client";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

function stubFetch(...answers: [number, unknown][]) {
  const f = vi.fn(async () => {
    const [status, body] = answers.shift() ?? [500, null];
    return new Response(body === undefined ? "not json" : JSON.stringify(body), { status });
  });
  vi.stubGlobal("fetch", f);
  return f;
}

describe("call", () => {
  test("GET は本文なし、送るときは JSON。同じ origin の Cookie を付ける", async () => {
    const f = stubFetch([200, { ok: true }], [200, { ok: true }]);
    await call("sky", z.object({ ok: z.boolean() }));
    expect(f).toHaveBeenLastCalledWith("/api/sky", {
      method: "GET",
      credentials: "same-origin",
      headers: {},
      body: undefined,
    });
    await call("x", z.object({ ok: z.boolean() }), { method: "POST", body: { a: 1 } });
    expect(f).toHaveBeenLastCalledWith("/api/x", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: '{"a":1}',
    });
  });
  test("失敗はサーバーの文言か、なければ状態の番号で ApiError", async () => {
    stubFetch([400, { error: "形が違う" }], [502, undefined]);
    await expect(call("a", z.unknown())).rejects.toEqual(new ApiError(400, "形が違う"));
    const e = await call("a", z.unknown()).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(ApiError);
    expect((e as ApiError).status).toBe(502);
    expect((e as ApiError).message).toBe("失敗した (502)");
  });
  test("失敗の答えが JSON でも形が違えば「答えの形が違う」", async () => {
    stubFetch([400, { nope: 1 }]);
    await expect(call("a", z.unknown())).rejects.toEqual(new ApiError(400, "答えの形が違う"));
  });
  test("答えの形が違えば止まる", async () => {
    stubFetch([200, { nope: 1 }]);
    await expect(call("a", z.object({ ok: z.boolean() }))).rejects.toThrow();
  });
});

describe("stars", () => {
  test("それぞれの道・方法・本文", async () => {
    const star = { id: "s", region: "関東", word: null, arrivedAt: 1 };
    const f = stubFetch(
      [200, { id: "s", arrivedAt: 1, region: "関東" }],
      [200, { count: 1, stars: [star] }],
      [200, { ok: true }],
      [200, { ok: true }],
    );
    expect(await stars.hello("k", "関東", 1)).toEqual({ id: "s", arrivedAt: 1, region: "関東" });
    expect(await stars.sky()).toEqual({ count: 1, stars: [star] });
    expect(await stars.setWord("k", "眠れない", 1)).toEqual({ ok: true });
    expect(await stars.clearWord("k")).toEqual({ ok: true });
    const sent = f.mock.calls.map((c) => {
      const [url, init] = c as unknown as [string, { method: string; body?: string }];
      return [url, init.method, init.body === undefined ? undefined : JSON.parse(init.body)];
    });
    expect(sent).toEqual([
      ["/api/hello", "POST", { key: "k", region: "関東", terms: 1 }],
      ["/api/sky", "GET", undefined],
      ["/api/word", "PUT", { key: "k", word: "眠れない", terms: 1 }],
      ["/api/word", "DELETE", { key: "k" }],
    ]);
  });
  test("答えが ok でなければ止まる", async () => {
    stubFetch([200, { ok: false }]);
    await expect(stars.clearWord("k")).rejects.toThrow();
  });
});

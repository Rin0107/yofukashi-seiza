// @vitest-environment happy-dom
// 計画 v0.1 の受け入れテスト (wk が sha256 で固定する。変えない)
// 画面からサーバーを呼ぶ関数 (src/client.ts の stars) と、端末の合言葉・同意・地方・非表示の保存 (src/device.ts)。
import { afterEach, expect, test, vi } from "vitest";
import { stars } from "../../../src/client";
import {
  agreedVersion,
  hidden,
  myRegion,
  setAgreed,
  setHidden,
  setMyRegion,
  starKey,
} from "../../../src/device";

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

function stubFetch(body: unknown, status = 200) {
  const f = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", f);
  return f;
}

test("AC-1: starKey は初めてなら 43 字の base64url を作って保存し、次からは同じ値", () => {
  const a = starKey();
  expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(starKey()).toBe(a);
  expect(localStorage.getItem("yofukashi-seiza:key")).toBe(JSON.stringify(a));
  localStorage.clear();
  expect(starKey()).not.toBe(a);
});

test("AC-2: 壊れた合言葉は作り直す", () => {
  localStorage.setItem("yofukashi-seiza:key", JSON.stringify("short"));
  expect(starKey()).toMatch(/^[A-Za-z0-9_-]{43}$/);
});

test("AC-3: 同意した版・地方・非表示の一覧を保存して読める。初めは 0・空文字 (どこか)・空", () => {
  expect(agreedVersion()).toBe(0);
  expect(myRegion()).toBe("");
  expect(hidden()).toEqual([]);
  setAgreed(1);
  setMyRegion("近畿");
  setHidden(["s1", "s2"]);
  expect([agreedVersion(), myRegion(), hidden()]).toEqual([1, "近畿", ["s1", "s2"]]);
  localStorage.setItem("yofukashi-seiza:region", JSON.stringify("火星"));
  expect(myRegion()).toBe("");
});

test("AC-4: stars.hello は合言葉・地方・同意した版を POST で送り、星を返す", async () => {
  const f = stubFetch({ id: "s1", arrivedAt: 5, region: "近畿" });
  expect(await stars.hello("K".repeat(43), "近畿", 1)).toEqual({ id: "s1", arrivedAt: 5, region: "近畿" });
  expect(f).toHaveBeenCalledWith(
    "/api/hello",
    expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ key: "K".repeat(43), region: "近畿", terms: 1 }),
    }),
  );
});

test("AC-5: stars.sky は数と星を返す。形が違えば投げる", async () => {
  stubFetch({ count: 3, stars: [{ id: "s1", region: "", word: null, arrivedAt: 1 }] });
  expect(await stars.sky()).toEqual({
    count: 3,
    stars: [{ id: "s1", region: "", word: null, arrivedAt: 1 }],
  });
  stubFetch({ count: "3", stars: [] });
  await expect(stars.sky()).rejects.toThrow();
});

test("AC-6: stars.setWord は PUT、stars.clearWord は DELETE。失敗はサーバーの文で投げる", async () => {
  const f = stubFetch({ ok: true });
  await stars.setWord("K".repeat(43), "眠れない", 1);
  expect(f).toHaveBeenLastCalledWith(
    "/api/word",
    expect.objectContaining({
      method: "PUT",
      body: JSON.stringify({ key: "K".repeat(43), word: "眠れない", terms: 1 }),
    }),
  );
  await stars.clearWord("K".repeat(43));
  expect(f).toHaveBeenLastCalledWith(
    "/api/word",
    expect.objectContaining({ method: "DELETE", body: JSON.stringify({ key: "K".repeat(43) }) }),
  );
  stubFetch({ error: "少し待ってください" }, 429);
  await expect(stars.setWord("K".repeat(43), "x", 1)).rejects.toThrow("少し待ってください");
});

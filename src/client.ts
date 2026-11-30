// サーバー (/api/) との通信。答えは zod で検査してから使う。
// ログインはない。端末の合言葉は本文で送る (src/device.ts の starKey())。
import { z } from "zod";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const ErrorBody = z.object({ error: z.string() });

export async function call<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: { method?: string; body?: unknown },
): Promise<T> {
  const res = await fetch(`/api/${path}`, {
    method: init?.method ?? "GET",
    credentials: "same-origin",
    headers: init?.body === undefined ? {} : { "Content-Type": "application/json" },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
  });
  // 答えが JSON でなければ (Worker の外の失敗など)、状態の番号だけを伝える
  const body: unknown = await res.json().catch(() => ({ error: `失敗した (${res.status})` }));
  if (!res.ok) {
    const e = ErrorBody.safeParse(body);
    throw new ApiError(res.status, e.success ? e.data.error : "答えの形が違う");
  }
  return schema.parse(body);
}

const Ok = z.object({ ok: z.literal(true) });

export const SkyStarSchema = z.object({
  id: z.string(),
  region: z.string(),
  word: z.string().nullable(),
  arrivedAt: z.number(),
});
export type SkyStar = z.infer<typeof SkyStarSchema>;

/** 星 (ログインなし)。合言葉は端末の src/device.ts の starKey()。 */
export const stars = {
  hello: (key: string, region: string, terms: number) =>
    call("hello", z.object({ id: z.string(), arrivedAt: z.number(), region: z.string() }), {
      method: "POST",
      body: { key, region, terms },
    }),
  sky: () => call("sky", z.object({ count: z.number().int(), stars: z.array(SkyStarSchema) })),
  setWord: (key: string, word: string, terms: number) =>
    call("word", Ok, { method: "PUT", body: { key, word, terms } }),
  clearWord: (key: string) => call("word", Ok, { method: "DELETE", body: { key } }),
};

// ログインなしの星の API。合言葉は SHA-256 にしてから使い、IP・位置・ブラウザの名前 (UA) は読まない。ログを出さない。
import { z } from "zod";
import { isRegion } from "../regions";
import { TERMS_VERSION } from "../terms";
import { json, readJson } from "./api";
import type { Store } from "./db";
import { randomId } from "./session";

const Key = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const Hello = z.object({ key: Key, region: z.string().refine(isRegion), terms: z.number().int() });

/** 1 時間に灯せる回数 (同じ端末)。 */
const HELLO_PER_HOUR = 120;
const HOUR_MS = 3_600_000;

/** 端末の合言葉を SHA-256 (16 進 64 字) にする。合言葉そのものは残さない。 */
export async function ownerOf(key: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key)));
  return Array.from(d, (b) => b.toString(16).padStart(2, "0")).join("");
}

function reply(body: unknown, status = 200): Response {
  const res = json(body, status);
  res.headers.set("Cache-Control", "no-store");
  return res;
}

async function hello(req: Request, store: Store, now: number): Promise<Response> {
  const p = Hello.safeParse(await readJson(req));
  if (!p.success) return reply({ error: "形が違う" }, 400);
  if (p.data.terms !== TERMS_VERSION) return reply({ error: "規約に同意していない" }, 403);
  const owner = await ownerOf(p.data.key);
  if ((await store.countActions(owner, "hello", now - HOUR_MS)) >= HELLO_PER_HOUR)
    return reply({ error: "少し待ってください" }, 429);
  await store.recordAction(owner, "hello", now);
  const star = await store.hello(owner, randomId(16), p.data.region, now);
  if (star === null) return reply({ error: "空がいっぱい" }, 503);
  return reply({ id: star.id, arrivedAt: star.arrivedAt, region: p.data.region });
}

/** 星の道なら答えを返す。ほかの道なら null。 */
export async function handleStars(
  req: Request,
  path: string,
  store: Store,
  now: number,
): Promise<Response | null> {
  if (req.method === "POST" && path === "hello") return hello(req, store, now);
  return null;
}

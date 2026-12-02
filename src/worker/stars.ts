// ログインなしの星の API。合言葉は SHA-256 にしてから使い、IP・位置・ブラウザの名前 (UA) は読まない。ログを出さない。
import { z } from "zod";
import { findPersonalInfo } from "../pii";
import { isRegion } from "../regions";
import { TERMS_VERSION } from "../terms";
import { isAbusive, needsCare } from "../words";
import { json, readJson } from "./api";
import type { Store } from "./db";
import { randomId } from "./ids";

const Key = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const Hello = z.object({ key: Key, region: z.string().refine(isRegion), terms: z.number().int() });
const Word = z.object({ key: Key, word: z.string().max(200), terms: z.number().int() });
const Clear = z.object({ key: Key });

/** 空の答えを使い回す時間 (同じ Worker の中だけ)。人が増えても D1 を読む回数を抑える。 */
export const SKY_REUSE_MS = 5_000;
const skyMemo = new WeakMap<Store, { at: number; body: unknown }>();

/** 空の答えの形。星は 4 つの欄だけ (owner などを足してしまう変更を防ぐ)。 */
const SkyAnswer = z
  .object({
    count: z.number().int(),
    stars: z.array(
      z
        .object({ id: z.string(), region: z.string(), word: z.string().nullable(), arrivedAt: z.number() })
        .strict(),
    ),
  })
  .strict();

/** 1 時間に灯せる回数 (同じ端末)。 */
const HELLO_PER_HOUR = 120;
const HOUR_MS = 3_600_000;
/** 1 時間に置ける一言の回数 (同じ端末 / 全員)。 */
const WORD_PER_HOUR = 10;
const WORD_PER_HOUR_ALL = 600;
const WORD_MAX = 25;
/** 改行などの制御文字。 */
const CONTROL = /\p{Cc}/u;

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
  // 新しい星と一言の変化はすぐ見せる (灯し直しだけなら使い回す)
  if (star.isNew) skyMemo.delete(store);
  return reply({ id: star.id, arrivedAt: star.arrivedAt, region: p.data.region });
}

async function sky(store: Store, now: number): Promise<Response> {
  const m = skyMemo.get(store);
  if (m !== undefined && now >= m.at && now - m.at < SKY_REUSE_MS) return reply(m.body);
  const body = SkyAnswer.parse(await store.sky(now));
  skyMemo.set(store, { at: now, body });
  return reply(body);
}

async function putWord(req: Request, store: Store, now: number): Promise<Response> {
  const p = Word.safeParse(await readJson(req));
  if (!p.success) return reply({ error: "形が違う" }, 400);
  if (p.data.terms !== TERMS_VERSION) return reply({ error: "規約に同意していない" }, 403);
  const w = p.data.word.trim();
  if (w === "" || [...w].length > WORD_MAX) return reply({ error: "ひとことは 25 字まで" }, 400);
  if (CONTROL.test(w)) return reply({ error: "改行は使えません" }, 400);
  const kind = findPersonalInfo(w);
  if (kind) return reply({ error: `個人が分かることは書けません (${kind})` }, 400);
  if (needsCare(w)) return reply({ error: "その言葉は空には置きません" }, 400);
  if (isAbusive(w)) return reply({ error: "その言葉は置けません" }, 400);
  const owner = await ownerOf(p.data.key);
  if (
    (await store.countActions(owner, "word", now - HOUR_MS)) >= WORD_PER_HOUR ||
    (await store.countActions(null, "word", now - HOUR_MS)) >= WORD_PER_HOUR_ALL
  )
    return reply({ error: "少し待ってください" }, 429);
  await store.recordAction(owner, "word", now);
  if (!(await store.setWord(owner, w, now))) return reply({ error: "星がない" }, 404);
  skyMemo.delete(store);
  return reply({ ok: true });
}

async function clearWord(req: Request, store: Store): Promise<Response> {
  const p = Clear.safeParse(await readJson(req));
  if (!p.success) return reply({ error: "形が違う" }, 400);
  if (!(await store.clearWord(await ownerOf(p.data.key)))) return reply({ error: "星がない" }, 404);
  skyMemo.delete(store);
  return reply({ ok: true });
}

/** 星の道なら答えを返す。ほかの道なら null。 */
export async function handleStars(
  req: Request,
  path: string,
  store: Store,
  now: number,
): Promise<Response | null> {
  if (req.method === "POST" && path === "hello") return hello(req, store, now);
  if (req.method === "GET" && path === "sky") return sky(store, now);
  if (req.method === "PUT" && path === "word") return putWord(req, store, now);
  if (req.method === "DELETE" && path === "word") return clearWord(req, store);
  return null;
}

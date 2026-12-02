// Worker の入口。静的ファイル (ASSETS) と /api/ を分ける。
// /api/ の決まり:
//   - GET 以外は Origin が env.ORIGIN と同じときだけ受ける (ほかのサイトからの書き込みを止める)
//   - 星 (hello・sky・word) は Origin の検査のあと src/worker/stars.ts へ。ほかの道は 404
//   - 失敗の中身は外に出さない。ログには固定の文だけ (本文や利用者の情報を残さない)
import { json } from "./api";
import { Store, type DbEnv } from "./db";
import { harden } from "./security";
import { handleStars } from "./stars";

export interface Env extends DbEnv {
  ASSETS: Fetcher;
  /** 本番の origin (https://<名前>.<アカウント>.workers.dev)。書き込みの Origin の検査に使う */
  ORIGIN: string;
}

/** env ごとに Store を 1 つ (同じ Worker の中で空の答えを使い回すため。src/worker/stars.ts の SKY_REUSE_MS)。 */
const stores = new WeakMap<Env, Store>();
function storeOf(env: Env): Store {
  let s = stores.get(env);
  if (s === undefined) stores.set(env, (s = new Store(env)));
  return s;
}

export async function route(req: Request, env: Env, now: number): Promise<Response> {
  const url = new URL(req.url);
  const path = url.pathname.slice("/api/".length);
  if (req.method !== "GET" && req.headers.get("Origin") !== env.ORIGIN)
    return json({ error: "origin が違う" }, 403);
  const store = storeOf(env);
  const s = await handleStars(req, path, store, now);
  if (s) return s;
  return json({ error: "見つからない" }, 404);
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (!new URL(req.url).pathname.startsWith("/api/")) return harden(await env.ASSETS.fetch(req));
    try {
      return harden(await route(req, env, Date.now()), true);
    } catch {
      console.error("api: 処理に失敗した");
      return harden(json({ error: "失敗した" }, 500), true);
    }
  },
} satisfies ExportedHandler<Env>;

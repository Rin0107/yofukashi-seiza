// D1 に触れてよいのはこのファイルだけ (scripts/db-guard.mjs が CI で止める)。守りの部分 (wakuwaku guard で書き換え禁止)。
// 利用者のデータを読む・書く関数は全部 userId を受け取り、必ず `WHERE user_id = ?` を付ける (他人のデータを読めない・消せない)。
// 利用者をまたいで引くのは、ログインの途中 (パスキーの ID・セッションの指紋から誰かを知る) だけ。
// 星 (stars) はログインなし。利用者をまたいで読むのは sky だけで、owner は返さない (持ち主の許可 2026-11-28)。
//   ほかに星の表全体にかかるのは、行を返さない数だけの集計 (hello・countActions(null, …)) と、期限切れの掃除 (hello・recordAction) だけ。
//   sky は 15 秒ごとに呼ばれるので書かない (期限は WHERE で外し、掃除は hello に移した。持ち主の指定 2026-12-01)。

export interface DbEnv {
  DB: D1Database;
}

/** 夜の名前。12 時間前の日本の日付 (12/14 の夜は 0 時を過ぎても "2026-12-14")。 */
export const nightOf = (now: number) => new Date(now + (9 - 12) * 3_600_000).toISOString().slice(0, 10);

/** 星の期限と上限。星は 10 分見ていなければ消え、一言は 3 時間で消える。 */
export const SKY = { starTtlMs: 10 * 60_000, wordTtlMs: 180 * 60_000, skyMax: 150, starsMax: 5000 } as const;

/** 空に見える星。owner (合言葉の SHA-256) は入れない。 */
export interface SkyStar {
  id: string;
  region: string;
  word: string | null;
  arrivedAt: number;
}

export interface Passkey {
  userId: string;
  publicKey: Uint8Array<ArrayBuffer>;
  counter: number;
  transports: string[];
}

export interface Challenge {
  challenge: string;
  pendingUser: string | null;
}

/** D1 の BLOB は、版によって ArrayBuffer・Uint8Array・数の配列で返る。どれでも Uint8Array にする。 */
export function toBytes(v: unknown): Uint8Array<ArrayBuffer> {
  if (v instanceof Uint8Array) return new Uint8Array(v);
  if (v instanceof ArrayBuffer) return new Uint8Array(v);
  if (Array.isArray(v)) return Uint8Array.from(v as number[]);
  throw new Error("BLOB でない");
}

export class Store {
  readonly #db: D1Database;

  constructor(env: DbEnv) {
    this.#db = env.DB;
  }

  // ---- ログイン (利用者をまたぐのはここだけ) ----

  async putChallenge(
    id: string,
    challenge: string,
    purpose: string,
    pendingUser: string | null,
    expiresAt: number,
  ) {
    await this.#db
      .prepare(
        "INSERT INTO challenges (id, challenge, purpose, pending_user, expires_at) VALUES (?, ?, ?, ?, ?)",
      )
      .bind(id, challenge, purpose, pendingUser, expiresAt)
      .run();
  }

  /** 問題を取り出して消す (1 回しか使えない)。期限切れ・用途違いは null。古い問題もここで掃除する。 */
  async takeChallenge(id: string, purpose: string, now: number): Promise<Challenge | null> {
    const row = await this.#db
      .prepare("SELECT challenge, purpose, pending_user, expires_at FROM challenges WHERE id = ?")
      .bind(id)
      .first<{ challenge: string; purpose: string; pending_user: string | null; expires_at: number }>();
    await this.#db.batch([
      this.#db.prepare("DELETE FROM challenges WHERE id = ?").bind(id),
      this.#db.prepare("DELETE FROM challenges WHERE expires_at <= ?").bind(now),
    ]);
    if (row === null || row.purpose !== purpose || row.expires_at <= now) return null;
    return { challenge: row.challenge, pendingUser: row.pending_user };
  }

  async createUserWithPasskey(
    userId: string,
    credentialId: string,
    key: Omit<Passkey, "userId">,
    now: number,
  ) {
    await this.#db.batch([
      this.#db.prepare("INSERT INTO users (id, created_at) VALUES (?, ?)").bind(userId, now),
      this.#db
        .prepare(
          "INSERT INTO passkeys (credential_id, user_id, public_key, counter, transports, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        )
        .bind(credentialId, userId, key.publicKey, key.counter, JSON.stringify(key.transports), now),
    ]);
  }

  async findPasskey(credentialId: string): Promise<Passkey | null> {
    const row = await this.#db
      .prepare("SELECT user_id, public_key, counter, transports FROM passkeys WHERE credential_id = ?")
      .bind(credentialId)
      .first<{ user_id: string; public_key: unknown; counter: number; transports: string }>();
    if (row === null) return null;
    return {
      userId: row.user_id,
      publicKey: toBytes(row.public_key),
      counter: row.counter,
      transports: JSON.parse(row.transports) as string[],
    };
  }

  async updateCounter(userId: string, credentialId: string, counter: number) {
    await this.#db
      .prepare("UPDATE passkeys SET counter = ? WHERE credential_id = ? AND user_id = ?")
      .bind(counter, credentialId, userId)
      .run();
  }

  async putLogin(userId: string, sidHash: string, expiresAt: number, now: number) {
    await this.#db
      .prepare("INSERT INTO logins (sid_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)")
      .bind(sidHash, userId, expiresAt, now)
      .run();
  }

  /** セッションの指紋から利用者を引く。期限切れは null (消す)。 */
  async findLogin(sidHash: string, now: number): Promise<string | null> {
    const row = await this.#db
      .prepare("SELECT user_id, expires_at FROM logins WHERE sid_hash = ?")
      .bind(sidHash)
      .first<{ user_id: string; expires_at: number }>();
    if (row === null) return null;
    if (row.expires_at <= now) {
      await this.deleteLogin(sidHash);
      return null;
    }
    return row.user_id;
  }

  async deleteLogin(sidHash: string) {
    await this.#db.prepare("DELETE FROM logins WHERE sid_hash = ?").bind(sidHash).run();
  }

  /** アカウントと全データを消す。 */
  async deleteUser(userId: string) {
    await this.#db.batch(
      ["logins", "passkeys"]
        .map((t) => this.#db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).bind(userId))
        .concat([this.#db.prepare("DELETE FROM users WHERE id = ?").bind(userId)]),
    );
  }

  // ---- 星 (ログインなし。owner は端末の合言葉の SHA-256) ----

  /** 自分の星を灯す。生きていれば同じ星のまま見た時刻を進め、古ければ作り直す。空がいっぱいなら null。 */
  async hello(
    owner: string,
    id: string,
    region: string,
    now: number,
  ): Promise<{ id: string; arrivedAt: number; isNew: boolean } | null> {
    const alive = now - SKY.starTtlMs;
    // 期限の切れた星と一言を消す (sky ではなくここで。灯すのは 1 人 2 分に 1 回なので読み直しより少ない)
    await this.#db.batch([
      this.#db.prepare("DELETE FROM stars WHERE seen_at <= ?").bind(alive),
      this.#db
        .prepare("UPDATE stars SET word = NULL, word_at = NULL WHERE word_at <= ?")
        .bind(now - SKY.wordTtlMs),
    ]);
    const row = await this.#db
      .prepare("SELECT id, arrived_at, seen_at FROM stars WHERE owner = ?")
      .bind(owner)
      .first<{ id: string; arrived_at: number; seen_at: number }>();
    if (row !== null && row.seen_at > alive) {
      await this.#db
        .prepare("UPDATE stars SET region = ?, seen_at = ? WHERE owner = ?")
        .bind(region, now, owner)
        .run();
      await this.#countNight(now, 0);
      return { id: row.id, arrivedAt: row.arrived_at, isNew: false };
    }
    if (row !== null) await this.#db.prepare("DELETE FROM stars WHERE owner = ?").bind(owner).run();
    // 数えると入れるを 1 文にする (同時に来ても starsMax を超えない)
    const r = await this.#db
      .prepare(
        "INSERT INTO stars SELECT ?, ?, ?, NULL, NULL, ?, ? WHERE (SELECT count(*) FROM stars WHERE seen_at > ?) < ?",
      )
      .bind(id, owner, region, now, now, alive, SKY.starsMax)
      .run();
    if (r.meta.changes !== 1) return null;
    await this.#countNight(now, 1);
    return { id, arrivedAt: now, isNew: true };
  }

  /** 夜ごとの数 (いちばん多かった同時の人数と、来た星の数) だけを残す。誰かは残さない。 */
  async #countNight(now: number, arrived: number) {
    await this.#db
      .prepare(
        "INSERT INTO nights (night, peak, arrivals) VALUES (?, (SELECT count(*) FROM stars WHERE seen_at > ?), ?) " +
          "ON CONFLICT(night) DO UPDATE SET peak = max(peak, excluded.peak), arrivals = arrivals + excluded.arrivals",
      )
      .bind(nightOf(now), now - SKY.starTtlMs, arrived)
      .run();
  }

  /** 夜ごとの数 (新しい夜から)。 */
  async nights(limit: number): Promise<{ night: string; peak: number; arrivals: number }[]> {
    const { results } = await this.#db
      .prepare("SELECT night, peak, arrivals FROM nights ORDER BY night DESC LIMIT ?")
      .bind(limit)
      .all<{ night: string; peak: number; arrivals: number }>();
    return results;
  }

  /** 生きている自分の星の一言を入れ替える。星がなければ false。 */
  async setWord(owner: string, word: string, now: number): Promise<boolean> {
    const r = await this.#db
      .prepare("UPDATE stars SET word = ?, word_at = ? WHERE owner = ? AND seen_at > ?")
      .bind(word, now, owner, now - SKY.starTtlMs)
      .run();
    return r.meta.changes === 1;
  }

  async clearWord(owner: string): Promise<boolean> {
    const r = await this.#db
      .prepare("UPDATE stars SET word = NULL, word_at = NULL WHERE owner = ?")
      .bind(owner)
      .run();
    return r.meta.changes === 1;
  }

  /** 空。読むだけ (書かない)。期限の切れた星と一言は WHERE と CASE で外す。owner は返さない。 */
  async sky(now: number): Promise<{ count: number; stars: SkyStar[] }> {
    const alive = now - SKY.starTtlMs;
    const wordAlive = now - SKY.wordTtlMs;
    const n = await this.#db
      .prepare("SELECT count(*) AS n FROM stars WHERE seen_at > ?")
      .bind(alive)
      .first<{ n: number }>();
    const { results } = await this.#db
      .prepare(
        "SELECT id, region, CASE WHEN word_at > ? THEN word END AS word, arrived_at FROM stars WHERE seen_at > ? " +
          "ORDER BY (word IS NULL OR word_at <= ?), arrived_at DESC LIMIT ?",
      )
      .bind(wordAlive, alive, wordAlive, SKY.skyMax)
      .all<{ id: string; region: string; word: string | null; arrived_at: number }>();
    return {
      count: (n as { n: number }).n,
      stars: results.map((r) => ({ id: r.id, region: r.region, word: r.word, arrivedAt: r.arrived_at })),
    };
  }

  /** 送った回数の記録。1 時間より古い記録は消す。 */
  async recordAction(owner: string, action: string, now: number) {
    await this.#db.batch([
      this.#db.prepare("DELETE FROM star_actions WHERE created_at < ?").bind(now - 3_600_000),
      this.#db
        .prepare("INSERT INTO star_actions (owner, action, created_at) VALUES (?, ?, ?)")
        .bind(owner, action, now),
    ]);
  }

  /** since 以後の回数。owner が null なら全員。 */
  async countActions(owner: string | null, action: string, since: number): Promise<number> {
    const q =
      owner === null
        ? this.#db
            .prepare("SELECT count(*) AS n FROM star_actions WHERE action = ? AND created_at >= ?")
            .bind(action, since)
        : this.#db
            .prepare(
              "SELECT count(*) AS n FROM star_actions WHERE owner = ? AND action = ? AND created_at >= ?",
            )
            .bind(owner, action, since);
    return ((await q.first<{ n: number }>()) as { n: number }).n;
  }
}

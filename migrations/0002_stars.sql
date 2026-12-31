-- 持ち主の許可 2026-11-28。IP・位置は持たない。owner は端末の合言葉の SHA-256
CREATE TABLE stars (id TEXT PRIMARY KEY, owner TEXT NOT NULL UNIQUE, region TEXT NOT NULL, word TEXT, word_at INTEGER, arrived_at INTEGER NOT NULL, seen_at INTEGER NOT NULL);
CREATE INDEX stars_seen ON stars(seen_at);

CREATE TABLE star_actions (owner TEXT, action TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX star_actions_owner ON star_actions(owner, action, created_at);
CREATE INDEX star_actions_at ON star_actions(action, created_at);

-- 知らせる前の直し (持ち主の指示 2026-12-02)。個人が分かるものは持たない
-- 夜ごとの数だけ (night は 12 時間前の日本の日付。12/14 の夜は 0 時を過ぎても 2026-12-14)
CREATE TABLE nights (night TEXT PRIMARY KEY, peak INTEGER NOT NULL, arrivals INTEGER NOT NULL);

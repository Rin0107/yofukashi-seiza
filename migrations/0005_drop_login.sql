-- ログインなしのアプリ (持ち主の決定 2026-11-28)。雛形のパスキーのログインの表を消す。
-- 工場のログインは Google だけになった (持ち主の決定 2026-12-09) ので、パスキーの名残も残さない。中身は空 (書き込む道がなかった)。
DROP TABLE passkeys;
DROP TABLE challenges;
DROP TABLE logins;
DROP TABLE users;

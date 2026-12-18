import Database from 'better-sqlite3';
import path from 'node:path';

const file = process.env.DB_FILE || path.join(process.cwd(), 'data.sqlite');
const db = new Database(file);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin','trainer','trainee')),
  trainer_id TEXT REFERENCES users(id),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS handles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL DEFAULT 'codeforces',
  handle TEXT NOT NULL,
  verify_token TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0,
  last_sync_at TEXT,
  UNIQUE (user_id, platform)
);
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  submission_id INTEGER NOT NULL,
  problem_key TEXT NOT NULL,
  problem_name TEXT,
  verdict TEXT NOT NULL,
  tags TEXT NOT NULL,
  submitted_at INTEGER NOT NULL,
  UNIQUE (user_id, platform, submission_id)
);
CREATE TABLE IF NOT EXISTS weakness (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  tried INTEGER NOT NULL,
  solved INTEGER NOT NULL,
  wrong INTEGER NOT NULL,
  score REAL NOT NULL,
  computed_at TEXT NOT NULL,
  PRIMARY KEY (user_id, tag)
);
CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  creator_id TEXT NOT NULL REFERENCES users(id),
  opponent_id TEXT REFERENCES users(id),
  status TEXT NOT NULL CHECK (status IN ('open','live','finished')),
  duration_min INTEGER NOT NULL DEFAULT 60,
  started_at TEXT,
  ends_at TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS challenge_problems (
  challenge_id TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  problem_key TEXT NOT NULL,
  PRIMARY KEY (challenge_id, problem_key)
);
CREATE TABLE IF NOT EXISTS challenge_events (
  id TEXT PRIMARY KEY,
  challenge_id TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id),
  problem_key TEXT NOT NULL,
  solved INTEGER NOT NULL,
  penalty_min INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sub_user ON submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_weak_user ON weakness(user_id);
`);

export default db;

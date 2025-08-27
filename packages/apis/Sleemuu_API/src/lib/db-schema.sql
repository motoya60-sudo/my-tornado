-- D1 schema to satisfy API spec

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  apple_user_id TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT NOT NULL DEFAULT 'member',
  team_id TEXT,
  bedtime TEXT,
  wakeup_time TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  invitation_code TEXT UNIQUE NOT NULL,
  member_visibility_settings TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sleep_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  start_intent_at TEXT,
  phone_locked_at TEXT,
  phone_unlocked_at TEXT,
  end_intent_at TEXT,
  in_bed_start TEXT,
  in_bed_end TEXT,
  deep_sleep_minutes INTEGER,
  rem_sleep_minutes INTEGER,
  sleep_at TEXT, -- optional legacy
  wakeup_at TEXT, -- optional legacy
  created_at TEXT NOT NULL,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS todos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  estimated_time_minutes INTEGER,
  sort_order INTEGER DEFAULT 1000,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_selected_todos (
  user_id TEXT NOT NULL,
  todo_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS todo_completions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  todo_id TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS affection (
  user_id TEXT PRIMARY KEY,
  value INTEGER NOT NULL,
  updated_at TEXT NOT NULL
);



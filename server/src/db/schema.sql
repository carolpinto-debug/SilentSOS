-- SilentSOS database schema (SQLite)

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS profiles (
  user_id          INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  full_name        TEXT NOT NULL DEFAULT '',
  blood_group      TEXT NOT NULL DEFAULT '',
  conditions       TEXT NOT NULL DEFAULT '[]',   -- JSON array of condition keys
  allergies        TEXT NOT NULL DEFAULT '',
  medications      TEXT NOT NULL DEFAULT '',
  language         TEXT NOT NULL DEFAULT 'en',
  siren_enabled    INTEGER NOT NULL DEFAULT 0,   -- 0/1, Safety flow only
  notify_hospital  INTEGER NOT NULL DEFAULT 1,   -- 0/1, Medical flow toggle
  notify_police    INTEGER NOT NULL DEFAULT 1,   -- 0/1, Safety flow toggle
  updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS contacts (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  phone        TEXT NOT NULL,
  relationship TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS hospitals (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  address      TEXT NOT NULL,
  city         TEXT NOT NULL,
  state        TEXT NOT NULL,
  lat          REAL NOT NULL,
  lng          REAL NOT NULL,
  facility_type TEXT NOT NULL DEFAULT 'General', -- Government / Private / General
  tags         TEXT NOT NULL DEFAULT '',        -- specialty keywords, used to rank relevance for a condition
  direct_phone TEXT                              -- optional, verified local number if known
);

CREATE TABLE IF NOT EXISTS police_stations (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  address      TEXT NOT NULL,
  city         TEXT NOT NULL,
  state        TEXT NOT NULL,
  lat          REAL NOT NULL,
  lng          REAL NOT NULL,
  direct_phone TEXT                              -- optional, verified local number if known
);

CREATE TABLE IF NOT EXISTS first_aid (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  condition_key TEXT NOT NULL UNIQUE,
  label         TEXT NOT NULL,
  steps         TEXT NOT NULL DEFAULT '[]',  -- JSON array of strings
  warnings      TEXT NOT NULL DEFAULT '[]',  -- JSON array of strings
  keywords      TEXT NOT NULL DEFAULT ''     -- free-text symptom terms, used by the text-search matcher
);

CREATE TABLE IF NOT EXISTS translations (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  lang     TEXT NOT NULL,
  key      TEXT NOT NULL,
  value    TEXT NOT NULL,
  UNIQUE(lang, key)
);

CREATE TABLE IF NOT EXISTS alerts (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type               TEXT NOT NULL CHECK (type IN ('medical','safety')),
  status             TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled','resolved')),
  lat                REAL,
  lng                REAL,
  primary_condition  TEXT,                     -- condition_key chosen for medical alerts
  nearest_hospital_id INTEGER REFERENCES hospitals(id),
  nearest_hospital_km REAL,
  nearest_police_id   INTEGER REFERENCES police_stations(id),
  nearest_police_km   REAL,
  siren_active       INTEGER NOT NULL DEFAULT 0,
  created_at         TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at         TEXT NOT NULL DEFAULT (datetime('now')),
  cancelled_at       TEXT
);

CREATE TABLE IF NOT EXISTS notifications (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  alert_id    INTEGER NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('contact','hospital','police')),
  target_name TEXT NOT NULL,
  target_phone TEXT,
  message     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'simulated' CHECK (status IN ('simulated','sent','failed')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_contacts_user ON contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_alert ON notifications(alert_id);


-- User-owned emergency readiness and check-in state. JSON payloads are validated by API.
CREATE TABLE IF NOT EXISTS emergency_plans (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 plan_type TEXT NOT NULL,
 title TEXT NOT NULL,
 payload TEXT NOT NULL DEFAULT '{}',
 updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS journeys (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 destination TEXT NOT NULL,
 expected_at TEXT NOT NULL,
 grace_minutes INTEGER NOT NULL DEFAULT 15,
 contact_id INTEGER REFERENCES contacts(id) ON DELETE SET NULL,
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','checked_in','cancelled','escalation_due')),
 last_lat REAL, last_lng REAL, location_at TEXT,
 escalation_stage INTEGER NOT NULL DEFAULT 0,
 created_at TEXT NOT NULL DEFAULT (datetime('now')),
 updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS distress_phrases (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 phrase TEXT NOT NULL,
 message TEXT NOT NULL,
 contact_id INTEGER REFERENCES contacts(id) ON DELETE SET NULL,
 enabled INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_plans_user ON emergency_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_journeys_user ON journeys(user_id,status);
CREATE INDEX IF NOT EXISTS idx_distress_user ON distress_phrases(user_id);

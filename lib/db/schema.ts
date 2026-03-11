export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS topics (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  description TEXT,
  role        TEXT    NOT NULL CHECK(role IN ('PM', 'TPM', 'SWE', 'FSB')),
  category    TEXT    NOT NULL,
  difficulty  TEXT    NOT NULL DEFAULT 'medium' CHECK(difficulty IN ('easy', 'medium', 'hard')),
  tags        TEXT    NOT NULL DEFAULT '[]',
  is_custom   INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_topics_role_category ON topics(role, category);

CREATE TABLE IF NOT EXISTS study_content (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id     INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  content_type TEXT    NOT NULL DEFAULT 'deep_dive',
  content      TEXT    NOT NULL,
  model_used   TEXT    NOT NULL DEFAULT 'claude-sonnet-4-6',
  token_count  INTEGER,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE(topic_id, content_type)
);

CREATE INDEX IF NOT EXISTS idx_study_content_topic ON study_content(topic_id);

CREATE TABLE IF NOT EXISTS sr_cards (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id         INTEGER NOT NULL UNIQUE REFERENCES topics(id) ON DELETE CASCADE,
  ease_factor      REAL    NOT NULL DEFAULT 2.5,
  interval         INTEGER NOT NULL DEFAULT 1,
  repetitions      INTEGER NOT NULL DEFAULT 0,
  next_review_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  last_reviewed_at TEXT,
  total_reviews    INTEGER NOT NULL DEFAULT 0,
  total_correct    INTEGER NOT NULL DEFAULT 0,
  created_at       TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sr_cards_next_review ON sr_cards(next_review_at);

CREATE TABLE IF NOT EXISTS review_log (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id             INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  quality              INTEGER NOT NULL CHECK(quality BETWEEN 0 AND 5),
  ease_factor_before   REAL    NOT NULL,
  interval_before      INTEGER NOT NULL,
  ease_factor_after    REAL    NOT NULL,
  interval_after       INTEGER NOT NULL,
  reviewed_at          TEXT    NOT NULL DEFAULT (datetime('now')),
  session_type         TEXT    NOT NULL DEFAULT 'review' CHECK(session_type IN ('review', 'quiz', 'study'))
);

CREATE INDEX IF NOT EXISTS idx_review_log_topic ON review_log(topic_id);
CREATE INDEX IF NOT EXISTS idx_review_log_date  ON review_log(reviewed_at);

CREATE TABLE IF NOT EXISTS quiz_sessions (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  role            TEXT    NOT NULL CHECK(role IN ('PM', 'TPM', 'SWE', 'FSB')),
  category        TEXT,
  topic_id        INTEGER REFERENCES topics(id) ON DELETE SET NULL,
  status          TEXT    NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'completed', 'abandoned')),
  total_questions INTEGER NOT NULL DEFAULT 5,
  questions_done  INTEGER NOT NULL DEFAULT 0,
  total_score     INTEGER NOT NULL DEFAULT 0,
  max_score       INTEGER NOT NULL DEFAULT 0,
  started_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  completed_at    TEXT
);

CREATE INDEX IF NOT EXISTS idx_quiz_sessions_role   ON quiz_sessions(role);
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_status ON quiz_sessions(status);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id             INTEGER NOT NULL REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  topic_id               INTEGER REFERENCES topics(id) ON DELETE SET NULL,
  question_text          TEXT    NOT NULL,
  question_type          TEXT    NOT NULL DEFAULT 'open_ended' CHECK(question_type IN ('open_ended', 'scenario', 'coding', 'system_design')),
  user_answer            TEXT,
  score                  INTEGER CHECK(score BETWEEN 0 AND 10),
  feedback               TEXT,
  model_score_rationale  TEXT,
  question_order         INTEGER NOT NULL DEFAULT 1,
  answered_at            TEXT,
  created_at             TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_quiz_questions_session ON quiz_questions(session_id);

CREATE TABLE IF NOT EXISTS project_suggestions (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  role            TEXT    NOT NULL CHECK(role IN ('PM', 'TPM', 'SWE', 'FSB')),
  category        TEXT    NOT NULL,
  title           TEXT    NOT NULL,
  description     TEXT    NOT NULL,
  difficulty      TEXT    NOT NULL DEFAULT 'intermediate' CHECK(difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_hours INTEGER,
  skills_covered  TEXT    NOT NULL DEFAULT '[]',
  status          TEXT    NOT NULL DEFAULT 'suggested' CHECK(status IN ('suggested', 'in_progress', 'completed')),
  is_bookmarked   INTEGER NOT NULL DEFAULT 0,
  generated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_projects_role ON project_suggestions(role);

CREATE TABLE IF NOT EXISTS trend_reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  role          TEXT    NOT NULL CHECK(role IN ('PM', 'TPM', 'SWE', 'FSB', 'all')),
  topic_area    TEXT    NOT NULL,
  content       TEXT    NOT NULL,
  key_points    TEXT    NOT NULL DEFAULT '[]',
  sources_noted TEXT    NOT NULL DEFAULT '[]',
  model_used    TEXT    NOT NULL DEFAULT 'claude-sonnet-4-6',
  generated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  is_pinned     INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_trends_role ON trend_reports(role);

CREATE TABLE IF NOT EXISTS user_settings (
  id                      INTEGER PRIMARY KEY DEFAULT 1 CHECK(id = 1),
  active_role             TEXT    NOT NULL DEFAULT 'all' CHECK(active_role IN ('PM', 'TPM', 'SWE', 'FSB', 'all')),
  daily_review_target     INTEGER NOT NULL DEFAULT 20,
  daily_new_topics        INTEGER NOT NULL DEFAULT 3,
  streak_current          INTEGER NOT NULL DEFAULT 0,
  streak_longest          INTEGER NOT NULL DEFAULT 0,
  last_activity_date      TEXT,
  onboarding_complete     INTEGER NOT NULL DEFAULT 0,
  -- Role weights (percentages summing to 100)
  weight_pm               INTEGER NOT NULL DEFAULT 40,
  weight_tpm              INTEGER NOT NULL DEFAULT 30,
  weight_swe              INTEGER NOT NULL DEFAULT 30,
  -- Per-role daily review caps (0 = no cap)
  daily_cap_pm            INTEGER NOT NULL DEFAULT 0,
  daily_cap_tpm           INTEGER NOT NULL DEFAULT 0,
  daily_cap_swe           INTEGER NOT NULL DEFAULT 0,
  -- SM-2 aggressiveness: 'gentle' | 'normal' | 'aggressive'
  sm2_mode                TEXT    NOT NULL DEFAULT 'normal' CHECK(sm2_mode IN ('gentle', 'normal', 'aggressive')),
  -- Disabled categories (JSON array of "role:category" strings)
  disabled_categories     TEXT    NOT NULL DEFAULT '[]',
  created_at              TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at              TEXT    NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO user_settings (id) VALUES (1);
`;

// Migration to add FSB role support to existing databases that only had PM/TPM/SWE
export const MIGRATION_ADD_FSB_SQL = `
PRAGMA foreign_keys = OFF;

-- Recreate topics with FSB support
CREATE TABLE IF NOT EXISTS topics_fsb_migration (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT    NOT NULL,
  description TEXT,
  role        TEXT    NOT NULL CHECK(role IN ('PM', 'TPM', 'SWE', 'FSB')),
  category    TEXT    NOT NULL,
  difficulty  TEXT    NOT NULL DEFAULT 'medium' CHECK(difficulty IN ('easy', 'medium', 'hard')),
  tags        TEXT    NOT NULL DEFAULT '[]',
  is_custom   INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO topics_fsb_migration SELECT * FROM topics;
DROP TABLE topics;
ALTER TABLE topics_fsb_migration RENAME TO topics;
CREATE INDEX IF NOT EXISTS idx_topics_role_category ON topics(role, category);

-- Recreate quiz_sessions with FSB support
CREATE TABLE IF NOT EXISTS quiz_sessions_fsb_migration (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  role            TEXT    NOT NULL CHECK(role IN ('PM', 'TPM', 'SWE', 'FSB')),
  category        TEXT,
  topic_id        INTEGER REFERENCES topics(id) ON DELETE SET NULL,
  status          TEXT    NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'completed', 'abandoned')),
  total_questions INTEGER NOT NULL DEFAULT 5,
  questions_done  INTEGER NOT NULL DEFAULT 0,
  total_score     INTEGER NOT NULL DEFAULT 0,
  max_score       INTEGER NOT NULL DEFAULT 0,
  started_at      TEXT    NOT NULL DEFAULT (datetime('now')),
  completed_at    TEXT
);
INSERT INTO quiz_sessions_fsb_migration SELECT * FROM quiz_sessions;
DROP TABLE quiz_sessions;
ALTER TABLE quiz_sessions_fsb_migration RENAME TO quiz_sessions;
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_role   ON quiz_sessions(role);
CREATE INDEX IF NOT EXISTS idx_quiz_sessions_status ON quiz_sessions(status);

-- Recreate project_suggestions with FSB support
CREATE TABLE IF NOT EXISTS project_suggestions_fsb_migration (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  role            TEXT    NOT NULL CHECK(role IN ('PM', 'TPM', 'SWE', 'FSB')),
  category        TEXT    NOT NULL,
  title           TEXT    NOT NULL,
  description     TEXT    NOT NULL,
  difficulty      TEXT    NOT NULL DEFAULT 'intermediate' CHECK(difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_hours INTEGER,
  skills_covered  TEXT    NOT NULL DEFAULT '[]',
  status          TEXT    NOT NULL DEFAULT 'suggested' CHECK(status IN ('suggested', 'in_progress', 'completed')),
  is_bookmarked   INTEGER NOT NULL DEFAULT 0,
  generated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO project_suggestions_fsb_migration SELECT * FROM project_suggestions;
DROP TABLE project_suggestions;
ALTER TABLE project_suggestions_fsb_migration RENAME TO project_suggestions;
CREATE INDEX IF NOT EXISTS idx_projects_role ON project_suggestions(role);

-- Recreate trend_reports with FSB support
CREATE TABLE IF NOT EXISTS trend_reports_fsb_migration (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  role          TEXT    NOT NULL CHECK(role IN ('PM', 'TPM', 'SWE', 'FSB', 'all')),
  topic_area    TEXT    NOT NULL,
  content       TEXT    NOT NULL,
  key_points    TEXT    NOT NULL DEFAULT '[]',
  sources_noted TEXT    NOT NULL DEFAULT '[]',
  model_used    TEXT    NOT NULL DEFAULT 'claude-sonnet-4-6',
  generated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  is_pinned     INTEGER NOT NULL DEFAULT 0
);
INSERT INTO trend_reports_fsb_migration SELECT * FROM trend_reports;
DROP TABLE trend_reports;
ALTER TABLE trend_reports_fsb_migration RENAME TO trend_reports;
CREATE INDEX IF NOT EXISTS idx_trends_role ON trend_reports(role);

-- Recreate user_settings with FSB support
CREATE TABLE IF NOT EXISTS user_settings_fsb_migration (
  id                      INTEGER PRIMARY KEY DEFAULT 1 CHECK(id = 1),
  active_role             TEXT    NOT NULL DEFAULT 'all' CHECK(active_role IN ('PM', 'TPM', 'SWE', 'FSB', 'all')),
  daily_review_target     INTEGER NOT NULL DEFAULT 20,
  daily_new_topics        INTEGER NOT NULL DEFAULT 3,
  streak_current          INTEGER NOT NULL DEFAULT 0,
  streak_longest          INTEGER NOT NULL DEFAULT 0,
  last_activity_date      TEXT,
  onboarding_complete     INTEGER NOT NULL DEFAULT 0,
  weight_pm               INTEGER NOT NULL DEFAULT 40,
  weight_tpm              INTEGER NOT NULL DEFAULT 30,
  weight_swe              INTEGER NOT NULL DEFAULT 30,
  daily_cap_pm            INTEGER NOT NULL DEFAULT 0,
  daily_cap_tpm           INTEGER NOT NULL DEFAULT 0,
  daily_cap_swe           INTEGER NOT NULL DEFAULT 0,
  sm2_mode                TEXT    NOT NULL DEFAULT 'normal' CHECK(sm2_mode IN ('gentle', 'normal', 'aggressive')),
  disabled_categories     TEXT    NOT NULL DEFAULT '[]',
  created_at              TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at              TEXT    NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO user_settings_fsb_migration SELECT * FROM user_settings;
DROP TABLE user_settings;
ALTER TABLE user_settings_fsb_migration RENAME TO user_settings;

PRAGMA foreign_keys = ON;
`;

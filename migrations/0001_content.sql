CREATE TABLE IF NOT EXISTS site_content (
  id TEXT PRIMARY KEY CHECK (id = 'main'),
  published_json TEXT NOT NULL,
  draft_json TEXT,
  updated_at TEXT NOT NULL,
  published_at TEXT NOT NULL
);

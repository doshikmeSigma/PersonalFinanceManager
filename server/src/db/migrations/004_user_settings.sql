CREATE TABLE user_settings (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  base_currency TEXT NOT NULL DEFAULT 'RUB' CHECK (base_currency IN ('RUB', 'USD', 'EUR')),
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  filters_json TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
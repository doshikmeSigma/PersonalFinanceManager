import { db } from '../db/index.js';

const columns = 'base_currency, theme, filters_json, updated_at';

function mapRow(row) {
  return {
    base_currency: row.base_currency,
    theme: row.theme,
    filters: row.filters_json ? JSON.parse(row.filters_json) : null,
    updated_at: row.updated_at,
  };
}

function ensure(userId) {
  db.prepare('INSERT OR IGNORE INTO user_settings (user_id) VALUES (?)').run(userId);
  return mapRow(db.prepare(`SELECT ${columns} FROM user_settings WHERE user_id = ?`).get(userId));
}

function update(userId, fields) {
  const keys = Object.keys(fields);
  const assignments = keys.map((key) => `${key} = ?`).join(', ');
  const values = keys.map((key) => fields[key]);

  db.prepare(
    `UPDATE user_settings SET ${assignments}, updated_at = datetime('now') WHERE user_id = ?`
  ).run(...values, userId);

  return ensure(userId);
}

export const settingsRepository = { ensure, update };
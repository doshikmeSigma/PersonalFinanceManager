import { db } from '../db/index.js';

const columns = 'id, user_id, name, type, color, icon, created_at, updated_at';

function list(userId, type) {
  if (type) {
    return db
      .prepare(`SELECT ${columns} FROM categories WHERE user_id = ? AND type = ? ORDER BY name`)
      .all(userId, type);
  }
  return db
    .prepare(`SELECT ${columns} FROM categories WHERE user_id = ? ORDER BY type, name`)
    .all(userId);
}

function findById(userId, id) {
  return db.prepare(`SELECT ${columns} FROM categories WHERE user_id = ? AND id = ?`).get(userId, id);
}

function create(userId, { name, type, color, icon }) {
  const result = db
    .prepare('INSERT INTO categories (user_id, name, type, color, icon) VALUES (?, ?, ?, ?, ?)')
    .run(userId, name, type, color, icon ?? null);

  return findById(userId, Number(result.lastInsertRowid));
}

function update(userId, id, fields) {
  const keys = Object.keys(fields);
  const assignments = keys.map((key) => `${key} = ?`).join(', ');
  const values = keys.map((key) => fields[key]);

  db.prepare(
    `UPDATE categories SET ${assignments}, updated_at = datetime('now') WHERE user_id = ? AND id = ?`
  ).run(...values, userId, id);

  return findById(userId, id);
}

function remove(userId, id) {
  const result = db.prepare('DELETE FROM categories WHERE user_id = ? AND id = ?').run(userId, id);
  return result.changes > 0;
}

export const categoriesRepository = { list, findById, create, update, remove };
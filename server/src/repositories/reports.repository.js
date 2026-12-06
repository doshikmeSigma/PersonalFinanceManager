import { db } from '../db/index.js';

const columns = 'id, name, params_json, created_at, updated_at';

function mapRow(row) {
  if (!row) {
    return row;
  }
  return {
    id: row.id,
    name: row.name,
    params: JSON.parse(row.params_json),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function list(userId) {
  return db.prepare(`SELECT ${columns} FROM reports WHERE user_id = ? ORDER BY created_at DESC`)
    .all(userId)
    .map(mapRow);
}

function findById(userId, id) {
  return mapRow(db.prepare(`SELECT ${columns} FROM reports WHERE user_id = ? AND id = ?`).get(userId, id));
}

function create(userId, { name, params }) {
  const result = db.prepare('INSERT INTO reports (user_id, name, params_json) VALUES (?, ?, ?)')
    .run(userId, name, JSON.stringify(params));

  return findById(userId, Number(result.lastInsertRowid));
}

function remove(userId, id) {
  return db.prepare('DELETE FROM reports WHERE user_id = ? AND id = ?').run(userId, id).changes > 0;
}

export const reportsRepository = { list, findById, create, remove };
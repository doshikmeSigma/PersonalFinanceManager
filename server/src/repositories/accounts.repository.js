import { db } from '../db/index.js';

const columns = 'id, user_id, name, currency, kind, initial_balance, archived, created_at, updated_at';

function mapRow(row) {
  if (!row) {
    return row;
  }
  return {
    ...row,
    archived: Boolean(row.archived),
    balance: row.initial_balance,
  };
}

function list(userId, includeArchived) {
  const sql = includeArchived
    ? `SELECT ${columns} FROM accounts WHERE user_id = ? ORDER BY archived, name`
    : `SELECT ${columns} FROM accounts WHERE user_id = ? AND archived = 0 ORDER BY name`;

  return db.prepare(sql).all(userId).map(mapRow);
}

function findById(userId, id) {
  return mapRow(db.prepare(`SELECT ${columns} FROM accounts WHERE user_id = ? AND id = ?`).get(userId, id));
}

function create(userId, { name, currency, kind, initial_balance }) {
  const result = db
    .prepare('INSERT INTO accounts (user_id, name, currency, kind, initial_balance) VALUES (?, ?, ?, ?, ?)')
    .run(userId, name, currency, kind, initial_balance);

  return findById(userId, Number(result.lastInsertRowid));
}

function update(userId, id, fields) {
  const keys = Object.keys(fields);
  const assignments = keys.map((key) => `${key} = ?`).join(', ');
  const values = keys.map((key) => fields[key]);

  db.prepare(
    `UPDATE accounts SET ${assignments}, updated_at = datetime('now') WHERE user_id = ? AND id = ?`
  ).run(...values, userId, id);

  return findById(userId, id);
}

function remove(userId, id) {
  const result = db.prepare('DELETE FROM accounts WHERE user_id = ? AND id = ?').run(userId, id);
  return result.changes > 0;
}

export const accountsRepository = { list, findById, create, update, remove };
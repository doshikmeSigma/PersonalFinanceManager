import { db } from '../db/index.js';

const balanceExpression = `
  a.initial_balance + COALESCE((
    SELECT SUM(
      CASE
        WHEN t.account_id = a.id AND t.type = 'income' THEN t.amount
        WHEN t.account_id = a.id AND t.type = 'expense' THEN -t.amount
        WHEN t.account_id = a.id AND t.type = 'transfer' THEN -t.amount
        WHEN t.target_account_id = a.id AND t.type = 'transfer' THEN t.amount
        ELSE 0
      END
    )
    FROM transactions t
    WHERE t.user_id = a.user_id AND (t.account_id = a.id OR t.target_account_id = a.id)
  ), 0)
`;

const columns = `
  a.id, a.user_id, a.name, a.currency, a.kind, a.initial_balance, a.archived,
  a.created_at, a.updated_at, ${balanceExpression} AS balance
`;

function mapRow(row) {
  if (!row) {
    return row;
  }
  return { ...row, archived: Boolean(row.archived) };
}

function list(userId, includeArchived) {
  const sql = includeArchived
    ? `SELECT ${columns} FROM accounts a WHERE a.user_id = ? ORDER BY a.archived, a.name`
    : `SELECT ${columns} FROM accounts a WHERE a.user_id = ? AND a.archived = 0 ORDER BY a.name`;

  return db.prepare(sql).all(userId).map(mapRow);
}

function findById(userId, id) {
  return mapRow(
    db.prepare(`SELECT ${columns} FROM accounts a WHERE a.user_id = ? AND a.id = ?`).get(userId, id)
  );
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
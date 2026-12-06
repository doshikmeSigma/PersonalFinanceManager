import { db } from '../db/index.js';

const columns = `
  r.id, r.title, r.account_id, r.category_id, r.type, r.amount, r.currency,
  r.frequency, r.next_date, r.comment, r.active, r.created_at, r.updated_at,
  a.name AS account_name, c.name AS category_name, c.color AS category_color
`;

const fromClause = `
  FROM recurring_templates r
  JOIN accounts a ON a.id = r.account_id
  JOIN categories c ON c.id = r.category_id
`;

function mapRow(row) {
  if (!row) {
    return row;
  }
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    amount: row.amount,
    currency: row.currency,
    frequency: row.frequency,
    next_date: row.next_date,
    comment: row.comment,
    active: Boolean(row.active),
    account: { id: row.account_id, name: row.account_name },
    category: { id: row.category_id, name: row.category_name, color: row.category_color },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function list(userId, activeOnly) {
  const sql = activeOnly
    ? `SELECT ${columns} ${fromClause} WHERE r.user_id = ? AND r.active = 1 ORDER BY r.next_date`
    : `SELECT ${columns} ${fromClause} WHERE r.user_id = ? ORDER BY r.active DESC, r.next_date`;

  return db.prepare(sql).all(userId).map(mapRow);
}

function findById(userId, id) {
  return mapRow(db.prepare(`SELECT ${columns} ${fromClause} WHERE r.user_id = ? AND r.id = ?`).get(userId, id));
}

function findDue(userId, date) {
  return db
    .prepare(`SELECT ${columns} ${fromClause} WHERE r.user_id = ? AND r.active = 1 AND r.next_date <= ? ORDER BY r.next_date`)
    .all(userId, date)
    .map(mapRow);
}

function create(userId, data) {
  const result = db
    .prepare(
      `INSERT INTO recurring_templates
        (user_id, title, account_id, category_id, type, amount, currency, frequency, next_date, comment)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      userId,
      data.title,
      data.account_id,
      data.category_id,
      data.type,
      data.amount,
      data.currency,
      data.frequency,
      data.next_date,
      data.comment ?? null
    );

  return findById(userId, Number(result.lastInsertRowid));
}

function update(userId, id, fields) {
  const keys = Object.keys(fields);
  const assignments = keys.map((key) => `${key} = ?`).join(', ');
  const values = keys.map((key) => fields[key]);

  db.prepare(
    `UPDATE recurring_templates SET ${assignments}, updated_at = datetime('now') WHERE user_id = ? AND id = ?`
  ).run(...values, userId, id);

  return findById(userId, id);
}

function remove(userId, id) {
  return db.prepare('DELETE FROM recurring_templates WHERE user_id = ? AND id = ?').run(userId, id).changes > 0;
}

export const recurringRepository = { list, findById, findDue, create, update, remove };
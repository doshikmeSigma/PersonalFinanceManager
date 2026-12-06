import { db } from '../db/index.js';

const selectColumns = `
  t.id, t.account_id, t.target_account_id, t.category_id,
  t.type, t.amount, t.currency, t.date, t.title, t.comment,
  t.created_at, t.updated_at,
  c.name AS category_name, c.color AS category_color,
  a.name AS account_name,
  ta.name AS target_account_name
`;

const fromClause = `
  FROM transactions t
  LEFT JOIN categories c ON c.id = t.category_id
  LEFT JOIN accounts a ON a.id = t.account_id
  LEFT JOIN accounts ta ON ta.id = t.target_account_id
`;

function mapRow(row) {
  return {
    id: row.id,
    date: row.date,
    type: row.type,
    amount: row.amount,
    currency: row.currency,
    title: row.title,
    comment: row.comment,
    category: row.category_id
      ? { id: row.category_id, name: row.category_name, color: row.category_color }
      : null,
    account: { id: row.account_id, name: row.account_name },
    target_account: row.target_account_id
      ? { id: row.target_account_id, name: row.target_account_name }
      : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function buildFilters(userId, filters) {
  const conditions = ['t.user_id = ?'];
  const params = [userId];

  if (filters.from) {
    conditions.push('t.date >= ?');
    params.push(filters.from);
  }
  if (filters.to) {
    conditions.push('t.date <= ?');
    params.push(filters.to);
  }
  if (filters.type) {
    conditions.push('t.type = ?');
    params.push(filters.type);
  }
  if (filters.category_id) {
    conditions.push('t.category_id = ?');
    params.push(filters.category_id);
  }
  if (filters.account_id) {
    conditions.push('(t.account_id = ? OR t.target_account_id = ?)');
    params.push(filters.account_id, filters.account_id);
  }
  if (filters.q) {
    const escaped = filters.q.toLowerCase().replace(/[\\%_]/g, (char) => `\\${char}`);
    const like = `%${escaped}%`;
    conditions.push(
      "(utf8_lower(t.title) LIKE ? ESCAPE '\\' OR utf8_lower(t.comment) LIKE ? ESCAPE '\\' OR utf8_lower(c.name) LIKE ? ESCAPE '\\' OR printf('%.2f', t.amount / 100.0) LIKE ? ESCAPE '\\')"
    );
    params.push(like, like, like, like);
  }

  return { where: `WHERE ${conditions.join(' AND ')}`, params };
}

function list(userId, filters) {
  const { where, params } = buildFilters(userId, filters);
  const offset = (filters.page - 1) * filters.limit;

  const items = db
    .prepare(`SELECT ${selectColumns} ${fromClause} ${where} ORDER BY t.date DESC, t.id DESC LIMIT ? OFFSET ?`)
    .all(...params, filters.limit, offset);

  const total = db.prepare(`SELECT COUNT(*) AS total ${fromClause} ${where}`).get(...params).total;

  return { items: items.map(mapRow), total };
}

function findById(userId, id) {
  const row = db
    .prepare(`SELECT ${selectColumns} ${fromClause} WHERE t.user_id = ? AND t.id = ?`)
    .get(userId, id);

  return row ? mapRow(row) : undefined;
}

function create(userId, data) {
  const result = db
    .prepare(
      `INSERT INTO transactions
        (user_id, account_id, category_id, type, amount, currency, date, title, comment)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      userId,
      data.account_id,
      data.category_id,
      data.type,
      data.amount,
      data.currency,
      data.date,
      data.title,
      data.comment ?? null
    );

  return findById(userId, Number(result.lastInsertRowid));
}

function update(userId, id, fields) {
  const keys = Object.keys(fields);
  const assignments = keys.map((key) => `${key} = ?`).join(', ');
  const values = keys.map((key) => fields[key]);

  db.prepare(
    `UPDATE transactions SET ${assignments}, updated_at = datetime('now') WHERE user_id = ? AND id = ?`
  ).run(...values, userId, id);

  return findById(userId, id);
}

function remove(userId, id) {
  const result = db.prepare('DELETE FROM transactions WHERE user_id = ? AND id = ?').run(userId, id);
  return result.changes > 0;
}

function countByCategory(userId, categoryId) {
  return db
    .prepare('SELECT COUNT(*) AS total FROM transactions WHERE user_id = ? AND category_id = ?')
    .get(userId, categoryId).total;
}

function countByAccount(userId, accountId) {
  return db
    .prepare('SELECT COUNT(*) AS total FROM transactions WHERE user_id = ? AND (account_id = ? OR target_account_id = ?)')
    .get(userId, accountId, accountId).total;
}

function createTransfer(userId, data) {
  const result = db
    .prepare(
      `INSERT INTO transactions
        (user_id, account_id, target_account_id, category_id, type, amount, currency, date, title, comment)
       VALUES (?, ?, ?, NULL, 'transfer', ?, ?, ?, ?, ?)`
    )
    .run(
      userId,
      data.account_id,
      data.target_account_id,
      data.amount,
      data.currency,
      data.date,
      data.title,
      data.comment ?? null
    );

  return findById(userId, Number(result.lastInsertRowid));
}

function existsDuplicate(userId, data) {
  const row = db
    .prepare(
      `SELECT id FROM transactions
       WHERE user_id = ? AND date = ? AND type = ? AND amount = ? AND currency = ?
         AND account_id = ? AND category_id IS ? AND title = ?`
    )
    .get(
      userId,
      data.date,
      data.type,
      data.amount,
      data.currency,
      data.account_id,
      data.category_id,
      data.title
    );

  return Boolean(row);
}

function listForExport(userId, filters) {
  const { where, params } = buildFilters(userId, filters);

  return db
    .prepare(`SELECT ${selectColumns} ${fromClause} ${where} ORDER BY t.date DESC, t.id DESC`)
    .all(...params)
    .map(mapRow);
}

export const transactionsRepository = {
  list,
  listForExport,
  findById,
  create,
  createTransfer,
  update,
  remove,
  countByCategory,
  countByAccount,
  existsDuplicate,
};
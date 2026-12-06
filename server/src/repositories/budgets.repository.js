import { db } from '../db/index.js';

const rateExpression = 'fx_rate(t.currency, b.currency, t.date)';

const spentExpression = `
  COALESCE((
    SELECT CAST(ROUND(SUM(t.amount * ${rateExpression})) AS INTEGER)
    FROM transactions t
    WHERE t.user_id = b.user_id
      AND t.type = 'expense'
      AND t.date >= b.period || '-01'
      AND t.date < date(b.period || '-01', '+1 month')
      AND (b.category_id IS NULL OR t.category_id = b.category_id)
  ), 0)
`;

const unconvertedExpression = `
  COALESCE((
    SELECT SUM(t.amount)
    FROM transactions t
    WHERE t.user_id = b.user_id
      AND t.type = 'expense'
      AND t.date >= b.period || '-01'
      AND t.date < date(b.period || '-01', '+1 month')
      AND (b.category_id IS NULL OR t.category_id = b.category_id)
      AND ${rateExpression} IS NULL
  ), 0)
`;

const columns = `
  b.id, b.category_id, b.period, b.limit_amount, b.currency, b.created_at, b.updated_at,
  c.name AS category_name, c.color AS category_color,
  ${spentExpression} AS spent_amount,
  ${unconvertedExpression} AS unconverted_amount
`;

const fromClause = 'FROM budgets b LEFT JOIN categories c ON c.id = b.category_id';

function mapRow(row) {
  if (!row) {
    return row;
  }
  return {
    id: row.id,
    period: row.period,
    limit_amount: row.limit_amount,
    spent_amount: row.spent_amount,
    unconverted_amount: row.unconverted_amount,
    currency: row.currency,
    category: row.category_id
      ? { id: row.category_id, name: row.category_name, color: row.category_color }
      : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function list(userId, period) {
  if (period) {
    return db
      .prepare(`SELECT ${columns} ${fromClause} WHERE b.user_id = ? AND b.period = ? ORDER BY b.category_id IS NULL DESC, c.name`)
      .all(userId, period)
      .map(mapRow);
  }
  return db
    .prepare(`SELECT ${columns} ${fromClause} WHERE b.user_id = ? ORDER BY b.period DESC, b.category_id IS NULL DESC, c.name`)
    .all(userId)
    .map(mapRow);
}

function findById(userId, id) {
  return mapRow(
    db.prepare(`SELECT ${columns} ${fromClause} WHERE b.user_id = ? AND b.id = ?`).get(userId, id)
  );
}

function create(userId, { category_id, period, limit_amount, currency }) {
  const result = db
    .prepare('INSERT INTO budgets (user_id, category_id, period, limit_amount, currency) VALUES (?, ?, ?, ?, ?)')
    .run(userId, category_id, period, limit_amount, currency);

  return findById(userId, Number(result.lastInsertRowid));
}

function update(userId, id, fields) {
  const keys = Object.keys(fields);
  const assignments = keys.map((key) => `${key} = ?`).join(', ');
  const values = keys.map((key) => fields[key]);

  db.prepare(
    `UPDATE budgets SET ${assignments}, updated_at = datetime('now') WHERE user_id = ? AND id = ?`
  ).run(...values, userId, id);

  return findById(userId, id);
}

function remove(userId, id) {
  const result = db.prepare('DELETE FROM budgets WHERE user_id = ? AND id = ?').run(userId, id);
  return result.changes > 0;
}

export const budgetsRepository = { list, findById, create, update, remove };
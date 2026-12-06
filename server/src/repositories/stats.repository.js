import { db } from '../db/index.js';

const rate = 'fx_rate(t.currency, ?, t.date)';

function totals(userId, currency, from, to) {
  return db
    .prepare(
      `SELECT
        CAST(ROUND(COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount * ${rate} END), 0)) AS INTEGER) AS income,
        CAST(ROUND(COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount * ${rate} END), 0)) AS INTEGER) AS expense,
        COALESCE(SUM(CASE WHEN ${rate} IS NULL THEN 1 ELSE 0 END), 0) AS unconverted_count
       FROM transactions t
       WHERE t.user_id = ? AND t.type IN ('income', 'expense') AND t.date >= ? AND t.date <= ?`
    )
    .get(currency, currency, currency, userId, from, to);
}

function byCategory(userId, currency, from, to) {
  return db
    .prepare(
      `SELECT
        t.category_id, c.name, c.color,
        CAST(ROUND(SUM(t.amount * ${rate})) AS INTEGER) AS amount
       FROM transactions t
       JOIN categories c ON c.id = t.category_id
       WHERE t.user_id = ? AND t.type = 'expense' AND t.date >= ? AND t.date <= ?
       GROUP BY t.category_id, c.name, c.color
       ORDER BY amount DESC`
    )
    .all(currency, userId, from, to);
}

function byPeriod(userId, currency, from, to, format) {
  return db
    .prepare(
      `SELECT
        strftime(?, t.date) AS period,
        CAST(ROUND(COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount * ${rate} END), 0)) AS INTEGER) AS income,
        CAST(ROUND(COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount * ${rate} END), 0)) AS INTEGER) AS expense
       FROM transactions t
       WHERE t.user_id = ? AND t.type IN ('income', 'expense') AND t.date >= ? AND t.date <= ?
       GROUP BY period
       ORDER BY period`
    )
    .all(format, currency, currency, userId, from, to);
}

function monthlyExpenses(userId, currency, from, to) {
  return db
    .prepare(
      `SELECT
        t.category_id, c.name, strftime('%Y-%m', t.date) AS period,
        CAST(ROUND(SUM(t.amount * ${rate})) AS INTEGER) AS amount
       FROM transactions t
       JOIN categories c ON c.id = t.category_id
       WHERE t.user_id = ? AND t.type = 'expense' AND t.date >= ? AND t.date <= ?
       GROUP BY t.category_id, period`
    )
    .all(currency, userId, from, to);
}

export const statsRepository = { totals, byCategory, byPeriod, monthlyExpenses };
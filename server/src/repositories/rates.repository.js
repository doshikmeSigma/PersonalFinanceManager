import { db } from '../db/index.js';

function list() {
  return db.prepare('SELECT base, quote, date, rate FROM fx_rates ORDER BY date DESC, base, quote').all();
}

function upsert({ base, quote, date, rate }) {
  db.prepare(
    `INSERT INTO fx_rates (base, quote, date, rate) VALUES (?, ?, ?, ?)
     ON CONFLICT (base, quote, date) DO UPDATE SET rate = excluded.rate`
  ).run(base, quote, date, rate);

  return db.prepare('SELECT base, quote, date, rate FROM fx_rates WHERE base = ? AND quote = ? AND date = ?')
    .get(base, quote, date);
}

export const ratesRepository = { list, upsert };
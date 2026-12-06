import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from '../config.js';

fs.mkdirSync(path.dirname(config.dbFile), { recursive: true });

export const db = new DatabaseSync(config.dbFile);

db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

db.function('utf8_lower', { deterministic: true }, (value) =>
  value === null || value === undefined ? null : String(value).toLowerCase()
);

let rateStatement;

db.function('fx_rate', (base, quote, date) => {
  if (base === quote) {
    return 1;
  }
  if (!rateStatement) {
    rateStatement = db.prepare(
      'SELECT rate FROM fx_rates WHERE base = ? AND quote = ? AND date <= ? ORDER BY date DESC LIMIT 1'
    );
  }
  const direct = rateStatement.get(base, quote, date);
  if (direct) {
    return direct.rate;
  }
  const inverse = rateStatement.get(quote, base, date);
  return inverse ? 1 / inverse.rate : null;
});
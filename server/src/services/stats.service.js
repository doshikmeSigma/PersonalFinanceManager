import { statsRepository } from '../repositories/stats.repository.js';
import { settingsRepository } from '../repositories/settings.repository.js';

const FORMATS = {
  day: '%Y-%m-%d',
  month: '%Y-%m',
};

function currentMonthRange() {
  const now = new Date();
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const last = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));

  return {
    from: first.toISOString().slice(0, 10),
    to: last.toISOString().slice(0, 10),
  };
}

export function getSummary(userId, query) {
  const currency = settingsRepository.ensure(userId).base_currency;
  const defaults = currentMonthRange();
  const from = query.from ?? defaults.from;
  const to = query.to ?? defaults.to;

  const totals = statsRepository.totals(userId, currency, from, to);

  return {
    currency,
    from,
    to,
    group_by: query.group_by,
    income: totals.income,
    expense: totals.expense,
    balance: totals.income - totals.expense,
    unconverted_count: totals.unconverted_count,
    by_category: statsRepository.byCategory(userId, currency, from, to),
    by_period: statsRepository.byPeriod(userId, currency, from, to, FORMATS[query.group_by]),
  };
}
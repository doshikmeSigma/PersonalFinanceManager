import { statsRepository } from '../repositories/stats.repository.js';
import { settingsRepository } from '../repositories/settings.repository.js';

const FORMATS = { day: '%Y-%m-%d', month: '%Y-%m' };
const FORECAST_MONTHS = 3;

function monthKey(date) {
  return date.toISOString().slice(0, 7);
}

function monthRange(key) {
  const [year, month] = key.split('-').map(Number);
  const last = new Date(Date.UTC(year, month, 0));
  return { from: `${key}-01`, to: last.toISOString().slice(0, 10) };
}

function currentMonthRange() {
  const now = new Date();
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const last = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));
  return { from: first.toISOString().slice(0, 10), to: last.toISOString().slice(0, 10) };
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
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

export function getForecast(userId) {
  const currency = settingsRepository.ensure(userId).base_currency;
  const now = new Date();

  const months = [];
  for (let offset = FORECAST_MONTHS; offset >= 1; offset -= 1) {
    months.push(monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1))));
  }

  const from = monthRange(months[0]).from;
  const to = monthRange(months[months.length - 1]).to;
  const rows = statsRepository.monthlyExpenses(userId, currency, from, to);

  const grouped = new Map();
  const activeMonths = new Set();

  for (const row of rows) {
    if (row.amount === null) {
      continue;
    }
    activeMonths.add(row.period);
    if (!grouped.has(row.category_id)) {
      grouped.set(row.category_id, { category_id: row.category_id, name: row.name, values: new Map() });
    }
    grouped.get(row.category_id).values.set(row.period, row.amount);
  }

  const byCategory = [...grouped.values()]
    .map((entry) => ({
      category_id: entry.category_id,
      name: entry.name,
      amount: median(months.map((month) => entry.values.get(month) ?? 0)),
    }))
    .sort((a, b) => b.amount - a.amount);

  const nextMonth = monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)));

  return {
    month: nextMonth,
    method: 'median',
    months_used: activeMonths.size,
    months_window: months,
    currency,
    total: byCategory.reduce((sum, item) => sum + item.amount, 0),
    by_category: byCategory,
  };
}
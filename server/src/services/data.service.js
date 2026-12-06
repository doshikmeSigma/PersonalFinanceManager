import { parse } from 'csv-parse/sync';
import { db } from '../db/index.js';
import { ApiError } from '../utils/ApiError.js';
import { toCsv, toMinorUnits, toMajorUnits } from '../utils/csv.js';
import { csvRowSchema } from '../validation/data.schema.js';
import { accountsRepository } from '../repositories/accounts.repository.js';
import { categoriesRepository } from '../repositories/categories.repository.js';
import { transactionsRepository } from '../repositories/transactions.repository.js';

const EXPORT_COLUMNS = ['date', 'type', 'amount', 'currency', 'category', 'account', 'title', 'comment'];

function findByName(items, name) {
  const target = String(name ?? '').trim().toLowerCase();
  return items.find((item) => item.name.toLowerCase() === target);
}

export function importCsv(userId, buffer, options) {
  if (!buffer || buffer.length === 0) {
    throw ApiError.badRequest('Файл пуст или не передан');
  }

  let records;
  try {
    records = parse(buffer.toString('utf8'), {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
      delimiter: [',', ';'],
    });
  } catch (error) {
    throw ApiError.badRequest('Не удалось разобрать CSV', [{ field: 'file', message: error.message }]);
  }

  const accounts = accountsRepository.list(userId, true);
  const categories = categoriesRepository.list(userId);
  const defaultAccount = options.account_id
    ? accounts.find((item) => item.id === options.account_id)
    : undefined;

  if (options.account_id && !defaultAccount) {
    throw ApiError.badRequest('Счёт по умолчанию не найден');
  }

  const errors = [];
  let imported = 0;
  let skipped = 0;

  db.exec('BEGIN');
  try {
    records.forEach((record, index) => {
      const line = index + 2;
      const parsed = csvRowSchema.safeParse(record);

      if (!parsed.success) {
        errors.push({ line, reason: parsed.error.issues.map((issue) => issue.message).join('; ') });
        return;
      }

      const row = parsed.data;
      const account = row.account ? findByName(accounts, row.account) : defaultAccount;
      if (!account) {
        errors.push({ line, reason: `счёт не найден: ${row.account ?? 'не указан'}` });
        return;
      }
      if (account.archived) {
        errors.push({ line, reason: `счёт в архиве: ${account.name}` });
        return;
      }

      const category = categories.find(
        (item) => item.name.toLowerCase() === row.category.trim().toLowerCase() && item.type === row.type
      );
      if (!category) {
        errors.push({ line, reason: `категория не найдена: ${row.category} (${row.type})` });
        return;
      }

      const amount = toMinorUnits(row.amount);
      if (amount === null || amount <= 0) {
        errors.push({ line, reason: `некорректная сумма: ${row.amount}` });
        return;
      }

      const payload = {
        date: row.date,
        type: row.type,
        amount,
        currency: row.currency ?? account.currency,
        account_id: account.id,
        category_id: category.id,
        title: row.title ?? '',
        comment: row.comment ?? null,
      };

      if (transactionsRepository.existsDuplicate(userId, payload)) {
        skipped += 1;
        return;
      }

      transactionsRepository.create(userId, payload);
      imported += 1;
    });

    if (options.dry_run) {
      db.exec('ROLLBACK');
    } else {
      db.exec('COMMIT');
    }
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  return { imported, skipped, dry_run: options.dry_run, errors };
}

export function exportCsv(userId, filters) {
  const items = transactionsRepository.listForExport(userId, filters);

  const rows = items.map((item) => ({
    date: item.date,
    type: item.type,
    amount: toMajorUnits(item.amount),
    currency: item.currency,
    category: item.category?.name ?? '',
    account: item.target_account
      ? `${item.account.name} -> ${item.target_account.name}`
      : item.account.name,
    title: item.title,
    comment: item.comment ?? '',
  }));

  return toCsv(rows, EXPORT_COLUMNS);
}
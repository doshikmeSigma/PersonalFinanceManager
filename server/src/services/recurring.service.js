import { ApiError } from '../utils/ApiError.js';
import { recurringRepository } from '../repositories/recurring.repository.js';
import { accountsRepository } from '../repositories/accounts.repository.js';
import { categoriesRepository } from '../repositories/categories.repository.js';
import { transactionsRepository } from '../repositories/transactions.repository.js';

function advanceDate(date, frequency) {
  const [year, month, day] = date.split('-').map(Number);

  if (frequency === 'daily' || frequency === 'weekly') {
    const next = new Date(Date.UTC(year, month - 1, day + (frequency === 'daily' ? 1 : 7)));
    return next.toISOString().slice(0, 10);
  }

  const targetYear = frequency === 'yearly' ? year + 1 : year;
  const targetMonth = frequency === 'yearly' ? month - 1 : month;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const next = new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay)));

  return next.toISOString().slice(0, 10);
}

function resolveRefs(userId, data, current) {
  const accountId = data.account_id ?? current?.account.id;
  const categoryId = data.category_id ?? current?.category.id;
  const type = data.type ?? current?.type;

  const account = accountsRepository.findById(userId, accountId);
  if (!account) {
    throw ApiError.badRequest('Счёт не найден');
  }
  if (account.archived) {
    throw ApiError.badRequest('Счёт находится в архиве');
  }

  const category = categoriesRepository.findById(userId, categoryId);
  if (!category) {
    throw ApiError.badRequest('Категория не найдена');
  }
  if (category.type !== type) {
    throw ApiError.badRequest('Тип шаблона не совпадает с типом категории');
  }

  return { account, category };
}

function getOwned(userId, id) {
  const template = recurringRepository.findById(userId, id);
  if (!template) {
    throw ApiError.notFound('Шаблон не найден');
  }
  return template;
}

export function listRecurring(userId, activeOnly) {
  return recurringRepository.list(userId, activeOnly);
}

export function createRecurring(userId, data) {
  const { account } = resolveRefs(userId, data);
  return recurringRepository.create(userId, { ...data, currency: account.currency });
}

export function updateRecurring(userId, id, data) {
  const current = getOwned(userId, id);
  const { account } = resolveRefs(userId, data, current);

  const fields = { ...data };
  if (typeof fields.active === 'boolean') {
    fields.active = Number(fields.active);
  }
  fields.currency = account.currency;

  return recurringRepository.update(userId, id, fields);
}

export function deleteRecurring(userId, id) {
  getOwned(userId, id);
  recurringRepository.remove(userId, id);
}

export function applyRecurring(userId, id) {
  const template = getOwned(userId, id);
  if (!template.active) {
    throw ApiError.badRequest('Шаблон отключён');
  }

  const { account } = resolveRefs(userId, {}, template);

  const transaction = transactionsRepository.create(userId, {
    date: template.next_date,
    type: template.type,
    amount: template.amount,
    currency: account.currency,
    account_id: template.account.id,
    category_id: template.category.id,
    title: template.title,
    comment: template.comment,
  });

  const updated = recurringRepository.update(userId, id, {
    next_date: advanceDate(template.next_date, template.frequency),
  });

  return { transaction, template: updated };
}

export function applyDue(userId) {
  const today = new Date().toISOString().slice(0, 10);
  const due = recurringRepository.findDue(userId, today);

  return due.map((template) => applyRecurring(userId, template.id));
}
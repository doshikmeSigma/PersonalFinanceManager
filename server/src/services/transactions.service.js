import { ApiError } from '../utils/ApiError.js';
import { transactionsRepository } from '../repositories/transactions.repository.js';
import { accountsRepository } from '../repositories/accounts.repository.js';
import { categoriesRepository } from '../repositories/categories.repository.js';

export function listTransactions(userId, query) {
  const { items, total } = transactionsRepository.list(userId, query);

  return {
    items,
    total,
    page: query.page,
    limit: query.limit,
  };
}

export function createTransaction(userId, data) {
  const account = accountsRepository.findById(userId, data.account_id);
  if (!account) {
    throw ApiError.badRequest('Счёт не найден');
  }
  if (account.archived) {
    throw ApiError.badRequest('Счёт находится в архиве');
  }

  const category = categoriesRepository.findById(userId, data.category_id);
  if (!category) {
    throw ApiError.badRequest('Категория не найдена');
  }
  if (category.type !== data.type) {
    throw ApiError.badRequest('Тип операции не совпадает с типом категории');
  }

  return transactionsRepository.create(userId, {
    ...data,
    currency: account.currency,
  });
}

function getOwned(userId, id) {
  const transaction = transactionsRepository.findById(userId, id);
  if (!transaction) {
    throw ApiError.notFound('Операция не найдена');
  }
  return transaction;
}

export function updateTransaction(userId, id, data) {
  const current = getOwned(userId, id);

  if (current.type === 'transfer') {
    throw ApiError.badRequest('Перевод редактируется через /transfers');
  }

  const nextAccountId = data.account_id ?? current.account.id;
  const nextCategoryId = data.category_id ?? current.category.id;
  const nextType = data.type ?? current.type;

  const account = accountsRepository.findById(userId, nextAccountId);
  if (!account) {
    throw ApiError.badRequest('Счёт не найден');
  }
  if (data.account_id !== undefined && account.archived) {
    throw ApiError.badRequest('Счёт находится в архиве');
  }

  const category = categoriesRepository.findById(userId, nextCategoryId);
  if (!category) {
    throw ApiError.badRequest('Категория не найдена');
  }
  if (category.type !== nextType) {
    throw ApiError.badRequest('Тип операции не совпадает с типом категории');
  }

  return transactionsRepository.update(userId, id, {
    ...data,
    currency: account.currency,
  });
}

export function deleteTransaction(userId, id) {
  getOwned(userId, id);
  transactionsRepository.remove(userId, id);
}
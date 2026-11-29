import { ApiError } from '../utils/ApiError.js';
import { accountsRepository } from '../repositories/accounts.repository.js';
import { transactionsRepository } from '../repositories/transactions.repository.js';

export function createTransfer(userId, data) {
  if (data.account_id === data.target_account_id) {
    throw ApiError.badRequest('Нельзя переводить на тот же счёт');
  }

  const source = accountsRepository.findById(userId, data.account_id);
  const target = accountsRepository.findById(userId, data.target_account_id);

  if (!source || !target) {
    throw ApiError.badRequest('Счёт не найден');
  }
  if (source.archived || target.archived) {
    throw ApiError.badRequest('Счёт находится в архиве');
  }
  if (source.currency !== target.currency) {
    throw ApiError.badRequest('Перевод возможен только между счетами в одной валюте');
  }

  return transactionsRepository.createTransfer(userId, {
    ...data,
    currency: source.currency,
  });
}
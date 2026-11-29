import { ApiError } from '../utils/ApiError.js';
import { accountsRepository } from '../repositories/accounts.repository.js';
import { transactionsRepository } from '../repositories/transactions.repository.js';

function getOwned(userId, id) {
  const account = accountsRepository.findById(userId, id);
  if (!account) {
    throw ApiError.notFound('Счёт не найден');
  }
  return account;
}

function isUniqueViolation(error) {
  return String(error.message).includes('UNIQUE constraint failed');
}

export function listAccounts(userId, includeArchived) {
  return accountsRepository.list(userId, includeArchived);
}

export function createAccount(userId, data) {
  try {
    return accountsRepository.create(userId, data);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw ApiError.conflict('Счёт с таким названием уже существует');
    }
    throw error;
  }
}

export function updateAccount(userId, id, data) {
  getOwned(userId, id);

  const fields = { ...data };
  if (typeof fields.archived === 'boolean') {
    fields.archived = Number(fields.archived);
  }

  try {
    return accountsRepository.update(userId, id, fields);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw ApiError.conflict('Счёт с таким названием уже существует');
    }
    throw error;
  }
}

export function deleteAccount(userId, id) {
  getOwned(userId, id);

  const used = transactionsRepository.countByAccount(userId, id);
  if (used > 0) {
    throw ApiError.conflict(`Счёт используется в операциях: ${used}. Перенесите их или отправьте счёт в архив`);
  }

  accountsRepository.remove(userId, id);
}
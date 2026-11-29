import { transactionsRepository } from '../repositories/transactions.repository.js';

export function listTransactions(userId, query) {
  const { items, total } = transactionsRepository.list(userId, query);

  return {
    items,
    total,
    page: query.page,
    limit: query.limit,
  };
}
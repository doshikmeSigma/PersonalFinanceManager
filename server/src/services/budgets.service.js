import { ApiError } from '../utils/ApiError.js';
import { budgetsRepository } from '../repositories/budgets.repository.js';
import { categoriesRepository } from '../repositories/categories.repository.js';
import { settingsRepository } from '../repositories/settings.repository.js';

const WARNING_THRESHOLD = 0.8;

function decorate(budget) {
  if (!budget) {
    return budget;
  }

  const progress = Math.round((budget.spent_amount / budget.limit_amount) * 100) / 100;

  let state = 'ok';
  if (progress >= 1) {
    state = 'exceeded';
  } else if (progress >= WARNING_THRESHOLD) {
    state = 'warning';
  }

  return {
    ...budget,
    progress,
    state,
    remaining_amount: budget.limit_amount - budget.spent_amount,
  };
}

function getOwned(userId, id) {
  const budget = budgetsRepository.findById(userId, id);
  if (!budget) {
    throw ApiError.notFound('Лимит не найден');
  }
  return budget;
}

function isUniqueViolation(error) {
  return String(error.message).includes('UNIQUE constraint failed');
}

export function listBudgets(userId, period) {
  return budgetsRepository.list(userId, period).map(decorate);
}

export function createBudget(userId, data) {
  if (data.category_id !== null) {
    const category = categoriesRepository.findById(userId, data.category_id);
    if (!category) {
      throw ApiError.badRequest('Категория не найдена');
    }
    if (category.type !== 'expense') {
      throw ApiError.badRequest('Лимит можно задать только на категорию расходов');
    }
  }

  const currency = data.currency ?? settingsRepository.ensure(userId).base_currency;

  try {
    return decorate(budgetsRepository.create(userId, { ...data, currency }));
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw ApiError.conflict('Лимит на этот период уже задан');
    }
    throw error;
  }
}

export function updateBudget(userId, id, data) {
  getOwned(userId, id);

  try {
    return decorate(budgetsRepository.update(userId, id, data));
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw ApiError.conflict('Лимит на этот период уже задан');
    }
    throw error;
  }
}

export function deleteBudget(userId, id) {
  getOwned(userId, id);
  budgetsRepository.remove(userId, id);
}
import { ApiError } from '../utils/ApiError.js';
import { budgetsRepository } from '../repositories/budgets.repository.js';
import { categoriesRepository } from '../repositories/categories.repository.js';
import { settingsRepository } from '../repositories/settings.repository.js';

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
  return budgetsRepository.list(userId, period);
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
    return budgetsRepository.create(userId, { ...data, currency });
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
    return budgetsRepository.update(userId, id, data);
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
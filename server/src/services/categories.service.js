import { ApiError } from '../utils/ApiError.js';
import { categoriesRepository } from '../repositories/categories.repository.js';

function getOwned(userId, id) {
  const category = categoriesRepository.findById(userId, id);
  if (!category) {
    throw ApiError.notFound('Категория не найдена');
  }
  return category;
}

function isUniqueViolation(error) {
  return String(error.message).includes('UNIQUE constraint failed');
}

export function listCategories(userId, type) {
  return categoriesRepository.list(userId, type);
}

export function createCategory(userId, data) {
  try {
    return categoriesRepository.create(userId, data);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw ApiError.conflict('Категория с таким названием уже существует');
    }
    throw error;
  }
}

export function updateCategory(userId, id, data) {
  getOwned(userId, id);

  try {
    return categoriesRepository.update(userId, id, data);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw ApiError.conflict('Категория с таким названием уже существует');
    }
    throw error;
  }
}

export function deleteCategory(userId, id) {
  getOwned(userId, id);
  categoriesRepository.remove(userId, id);
}
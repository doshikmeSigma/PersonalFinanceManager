import { ApiError } from '../utils/ApiError.js';
import { reportsRepository } from '../repositories/reports.repository.js';
import { getSummary } from './stats.service.js';

function getOwned(userId, id) {
  const report = reportsRepository.findById(userId, id);
  if (!report) {
    throw ApiError.notFound('Отчёт не найден');
  }
  return report;
}

export function listReports(userId) {
  return reportsRepository.list(userId);
}

export function getReport(userId, id) {
  return getOwned(userId, id);
}

export function createReport(userId, data) {
  try {
    return reportsRepository.create(userId, data);
  } catch (error) {
    if (String(error.message).includes('UNIQUE constraint failed')) {
      throw ApiError.conflict('Отчёт с таким названием уже сохранён');
    }
    throw error;
  }
}

export function deleteReport(userId, id) {
  getOwned(userId, id);
  reportsRepository.remove(userId, id);
}

export function runReport(userId, id) {
  const report = getOwned(userId, id);
  return { report, summary: getSummary(userId, report.params) };
}
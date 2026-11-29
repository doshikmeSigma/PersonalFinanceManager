import { settingsRepository } from '../repositories/settings.repository.js';

export function getSettings(userId) {
  return settingsRepository.ensure(userId);
}

export function updateSettings(userId, data) {
  settingsRepository.ensure(userId);

  const fields = {};

  if (data.base_currency !== undefined) {
    fields.base_currency = data.base_currency;
  }
  if (data.theme !== undefined) {
    fields.theme = data.theme;
  }
  if (data.filters !== undefined) {
    fields.filters_json = data.filters === null ? null : JSON.stringify(data.filters);
  }

  return settingsRepository.update(userId, fields);
}
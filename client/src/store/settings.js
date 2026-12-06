import { create } from 'zustand';
import { api } from '../api/client';

function readLocal(key, fallback) {
  const raw = localStorage.getItem(key);
  return raw === null ? fallback : raw;
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

const initialTheme = readLocal('pfm.theme', 'light');
applyTheme(initialTheme);

export const useSettings = create((set) => ({
  baseCurrency: readLocal('pfm.currency', 'RUB'),
  theme: initialTheme,
  filters: JSON.parse(readLocal('pfm.filters', 'null')),

  load: async () => {
    const data = await api.get('/settings');
    localStorage.setItem('pfm.currency', data.base_currency);
    localStorage.setItem('pfm.theme', data.theme);
    localStorage.setItem('pfm.filters', JSON.stringify(data.filters));
    applyTheme(data.theme);
    set({ baseCurrency: data.base_currency, theme: data.theme, filters: data.filters });
  },

  update: async (patch) => {
    const data = await api.patch('/settings', patch);
    localStorage.setItem('pfm.currency', data.base_currency);
    localStorage.setItem('pfm.theme', data.theme);
    localStorage.setItem('pfm.filters', JSON.stringify(data.filters));
    applyTheme(data.theme);
    set({ baseCurrency: data.base_currency, theme: data.theme, filters: data.filters });
  },
}));
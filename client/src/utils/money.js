export function toMinor(value) {
  const normalized = String(value).replace(/\s/g, '').replace(',', '.');
  const number = Number(normalized);
  return Number.isFinite(number) ? Math.round(number * 100) : NaN;
}

export function toInput(minor) {
  return (minor / 100).toFixed(2);
}

export function formatMoney(minor, currency) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: currency || 'RUB',
    maximumFractionDigits: 2,
  }).format((minor || 0) / 100);
}
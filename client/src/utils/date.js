export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function currentPeriod() {
  return today().slice(0, 7);
}

export function monthBounds(period) {
  const parts = String(period || '').split('-').map(Number);
  const year = parts[0];
  const month = parts[1];

  if (!year || !month) {
    return monthBounds(currentPeriod());
  }

  const last = new Date(Date.UTC(year, month, 0));
  return { from: period + '-01', to: last.toISOString().slice(0, 10) };
}

export function formatDate(value) {
  if (!value) {
    return '';
  }
  const parts = String(value).slice(0, 10).split('-');
  return parts[2] + '.' + parts[1] + '.' + parts[0];
}

export function formatPeriod(value) {
  if (!value) {
    return '';
  }
  const names = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  const parts = String(value).split('-');
  const index = Number(parts[1]) - 1;
  return names[index] ? names[index] + ' ' + parts[0] : value;
}
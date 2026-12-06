export function toCsv(rows, columns) {
  const escape = (value) => {
    if (value === null || value === undefined) {
      return '';
    }
    const text = String(value);
    return /[";\n\r,]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };

  const lines = [columns.join(',')];
  for (const row of rows) {
    lines.push(columns.map((column) => escape(row[column])).join(','));
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function toMinorUnits(value) {
  const normalized = String(value).replace(/\s/g, '').replace(',', '.');
  const number = Number(normalized);
  if (!Number.isFinite(number)) {
    return null;
  }
  return Math.round(number * 100);
}

export function toMajorUnits(amount) {
  return (amount / 100).toFixed(2);
}
import { db } from './index.js';
import { hashPassword } from '../utils/password.js';

const EMAIL = 'demo@mail.ru';
const PASSWORD = 'demo1234';
const FACTORS = [0.82, 1.14, 0.95, 1.21, 0.88, 1.06, 1.18, 0.91, 1.0];

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(EMAIL);
if (existing) {
  db.prepare('DELETE FROM users WHERE id = ?').run(existing.id);
}

const passwordHash = await hashPassword(PASSWORD);
const userId = Number(
  db.prepare('INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)')
    .run(EMAIL, passwordHash, 'Demo').lastInsertRowid
);

db.prepare('INSERT INTO user_settings (user_id, base_currency, theme) VALUES (?, ?, ?)')
  .run(userId, 'RUB', 'light');

const insertAccount = db.prepare('INSERT INTO accounts (user_id, name, currency, kind, initial_balance) VALUES (?, ?, ?, ?, ?)');
const card = Number(insertAccount.run(userId, 'Карта', 'RUB', 'card', 5000000).lastInsertRowid);
const cash = Number(insertAccount.run(userId, 'Наличные', 'RUB', 'cash', 5000000).lastInsertRowid);
const savings = Number(insertAccount.run(userId, 'Накопления', 'RUB', 'savings', 20000000).lastInsertRowid);
const usd = Number(insertAccount.run(userId, 'Wallet USD', 'USD', 'cash', 20000).lastInsertRowid);

const insertCategory = db.prepare('INSERT INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)');
const food = Number(insertCategory.run(userId, 'Продукты', 'expense', '#ef4444').lastInsertRowid);
const transport = Number(insertCategory.run(userId, 'Транспорт', 'expense', '#f59e0b').lastInsertRowid);
const cafe = Number(insertCategory.run(userId, 'Кафе', 'expense', '#8b5cf6').lastInsertRowid);
const home = Number(insertCategory.run(userId, 'Жильё', 'expense', '#3b82f6').lastInsertRowid);
const fun = Number(insertCategory.run(userId, 'Развлечения', 'expense', '#ec4899').lastInsertRowid);
const salary = Number(insertCategory.run(userId, 'Зарплата', 'income', '#22c55e').lastInsertRowid);
const freelance = Number(insertCategory.run(userId, 'Подработка', 'income', '#14b8a6').lastInsertRowid);

const insertRate = db.prepare('INSERT OR REPLACE INTO fx_rates (base, quote, date, rate) VALUES (?, ?, ?, ?)');

function monthsBack(count) {
  const now = new Date();
  const result = [];
  for (let offset = count; offset >= 0; offset -= 1) {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    result.push(date.toISOString().slice(0, 7));
  }
  return result;
}

const months = monthsBack(3);

months.forEach((month, index) => {
  insertRate.run('USD', 'RUB', `${month}-01`, 90 + index * 1.4);
  insertRate.run('EUR', 'RUB', `${month}-01`, 98 + index * 1.1);
});

const insertTransaction = db.prepare(
  `INSERT INTO transactions
    (user_id, account_id, target_account_id, category_id, type, amount, currency, date, title, comment)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

const plan = [
  [food, 125000, 'Пятёрочка'],
  [food, 210000, 'Ашан'],
  [food, 89000, 'Магнит'],
  [transport, 60000, 'Метро'],
  [transport, 45000, 'Такси'],
  [cafe, 45000, 'Кофе'],
  [cafe, 120000, 'Обед'],
  [home, 450000, 'Аренда'],
  [fun, 90000, 'Кино'],
];

months.forEach((month, monthIndex) => {
  const incomeFactor = FACTORS[(monthIndex * 2) % FACTORS.length];

  insertTransaction.run(userId, card, null, salary, 'income', 9000000, 'RUB', `${month}-05`, 'Зарплата', null);
  insertTransaction.run(userId, card, null, freelance, 'income', Math.round(1500000 * incomeFactor), 'RUB', `${month}-18`, 'Проект', null);

  plan.forEach(([categoryId, amount, title], index) => {
    const day = String(3 + index * 3).padStart(2, '0');
    const factor = FACTORS[(monthIndex * 3 + index) % FACTORS.length];
    insertTransaction.run(
      userId,
      index % 2 === 0 ? card : cash,
      null,
      categoryId,
      'expense',
      Math.round(amount * factor),
      'RUB',
      `${month}-${day}`,
      title,
      null
    );
  });

  insertTransaction.run(userId, card, cash, null, 'transfer', 500000, 'RUB', `${month}-10`, 'Снятие наличных', null);
  insertTransaction.run(userId, card, savings, null, 'transfer', 1000000, 'RUB', `${month}-06`, 'В накопления', null);
  insertTransaction.run(userId, usd, null, fun, 'expense', Math.round(1500 * incomeFactor), 'USD', `${month}-22`, 'Steam', null);
});

const currentMonth = months[months.length - 1];
const monthStart = `${currentMonth}-01`;

function spent(categoryId) {
  return db.prepare(
    `SELECT CAST(ROUND(COALESCE(SUM(amount * fx_rate(currency, 'RUB', date)), 0)) AS INTEGER) AS total
     FROM transactions
     WHERE user_id = ? AND type = 'expense' AND date >= ? AND date < date(?, '+1 month')
       AND (? IS NULL OR category_id = ?)`
  ).get(userId, monthStart, monthStart, categoryId, categoryId).total;
}

const insertBudget = db.prepare('INSERT INTO budgets (user_id, category_id, period, limit_amount, currency) VALUES (?, ?, ?, ?, ?)');
insertBudget.run(userId, food, currentMonth, Math.max(10000, Math.round(spent(food) / 0.82)), 'RUB');
insertBudget.run(userId, cafe, currentMonth, Math.max(10000, Math.round(spent(cafe) / 1.08)), 'RUB');
insertBudget.run(userId, null, currentMonth, Math.max(10000, Math.round(spent(null) / 0.9)), 'RUB');

db.prepare('INSERT INTO reports (user_id, name, params_json) VALUES (?, ?, ?)')
  .run(userId, 'Расходы по месяцам', JSON.stringify({
    from: `${months[0]}-01`,
    to: `${currentMonth}-28`,
    group_by: 'month',
  }));

const now = new Date();
const nextMonthKey = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString().slice(0, 7);

const insertTemplate = db.prepare(
  `INSERT INTO recurring_templates
    (user_id, title, account_id, category_id, type, amount, currency, frequency, next_date, comment)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

insertTemplate.run(userId, 'Аренда квартиры', card, home, 'expense', 4500000, 'RUB', 'monthly', `${nextMonthKey}-01`, 'первого числа');
insertTemplate.run(userId, 'Подписка на музыку', card, fun, 'expense', 29900, 'RUB', 'monthly', `${currentMonth}-28`, null);
insertTemplate.run(userId, 'Интернет', card, home, 'expense', 70000, 'RUB', 'monthly', `${currentMonth}-15`, 'провайдер');
insertTemplate.run(userId, 'Спортзал', card, fun, 'expense', 250000, 'RUB', 'yearly', `${nextMonthKey}-10`, 'годовой абонемент');

console.log('[seed] готово');
console.log('[seed] вход:', EMAIL, '/', PASSWORD);
console.log('[seed] месяцев:', months.join(', '));
console.log('[seed] операций:', db.prepare('SELECT COUNT(*) AS n FROM transactions WHERE user_id = ?').get(userId).n);
db.close();
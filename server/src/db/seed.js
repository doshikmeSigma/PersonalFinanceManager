import { db } from './index.js';
import { hashPassword } from '../utils/password.js';

const EMAIL = 'demo@mail.ru';
const PASSWORD = 'demo1234';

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
const cash = Number(insertAccount.run(userId, 'Наличные', 'RUB', 'cash', 300000).lastInsertRowid);
const savings = Number(insertAccount.run(userId, 'Накопления', 'RUB', 'savings', 20000000).lastInsertRowid);
const usd = Number(insertAccount.run(userId, 'Wallet USD', 'USD', 'cash', 5000).lastInsertRowid);

const insertCategory = db.prepare('INSERT INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)');
const food = Number(insertCategory.run(userId, 'Продукты', 'expense', '#ef4444').lastInsertRowid);
const transport = Number(insertCategory.run(userId, 'Транспорт', 'expense', '#f59e0b').lastInsertRowid);
const cafe = Number(insertCategory.run(userId, 'Кафе', 'expense', '#8b5cf6').lastInsertRowid);
const home = Number(insertCategory.run(userId, 'Жильё', 'expense', '#3b82f6').lastInsertRowid);
const fun = Number(insertCategory.run(userId, 'Развлечения', 'expense', '#ec4899').lastInsertRowid);
const salary = Number(insertCategory.run(userId, 'Зарплата', 'income', '#22c55e').lastInsertRowid);
const freelance = Number(insertCategory.run(userId, 'Подработка', 'income', '#14b8a6').lastInsertRowid);

const insertRate = db.prepare('INSERT OR REPLACE INTO fx_rates (base, quote, date, rate) VALUES (?, ?, ?, ?)');
for (const month of ['2026-08', '2026-09', '2026-10', '2026-11', '2026-12']) {
  insertRate.run('USD', 'RUB', `${month}-01`, 92.5);
  insertRate.run('EUR', 'RUB', `${month}-01`, 100.2);
}

const insertTransaction = db.prepare(
  `INSERT INTO transactions
    (user_id, account_id, target_account_id, category_id, type, amount, currency, date, title, comment)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);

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

for (const month of months) {
  insertTransaction.run(userId, card, null, salary, 'income', 9000000, 'RUB', `${month}-05`, 'Зарплата', null);
  insertTransaction.run(userId, card, null, freelance, 'income', 1500000, 'RUB', `${month}-18`, 'Проект', null);

  plan.forEach(([categoryId, amount, title], index) => {
    const day = String(3 + index * 3).padStart(2, '0');
    const jitter = 1 + ((index % 3) - 1) * 0.15;
    insertTransaction.run(
      userId,
      index % 2 === 0 ? card : cash,
      null,
      categoryId,
      'expense',
      Math.round(amount * jitter),
      'RUB',
      `${month}-${day}`,
      title,
      null
    );
  });

  insertTransaction.run(userId, card, cash, null, 'transfer', 500000, 'RUB', `${month}-10`, 'Снятие наличных', null);
  insertTransaction.run(userId, card, savings, null, 'transfer', 1000000, 'RUB', `${month}-06`, 'В накопления', null);
  insertTransaction.run(userId, usd, null, fun, 'expense', 1500, 'USD', `${month}-22`, 'Steam', null);
}

const currentMonth = months[months.length - 1];
const insertBudget = db.prepare('INSERT INTO budgets (user_id, category_id, period, limit_amount, currency) VALUES (?, ?, ?, ?, ?)');
insertBudget.run(userId, food, currentMonth, 500000, 'RUB');
insertBudget.run(userId, cafe, currentMonth, 150000, 'RUB');
insertBudget.run(userId, null, currentMonth, 1500000, 'RUB');

db.prepare('INSERT INTO reports (user_id, name, params_json) VALUES (?, ?, ?)')
  .run(userId, 'Расходы по месяцам', JSON.stringify({
    from: `${months[0]}-01`,
    to: `${currentMonth}-28`,
    group_by: 'month',
  }));

const nextMonth = new Date();
const nextMonthKey = new Date(Date.UTC(nextMonth.getUTCFullYear(), nextMonth.getUTCMonth() + 1, 1))
  .toISOString().slice(0, 7);

db.prepare(
  `INSERT INTO recurring_templates
    (user_id, title, account_id, category_id, type, amount, currency, frequency, next_date, comment)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
).run(userId, 'Аренда квартиры', card, home, 'expense', 4500000, 'RUB', 'monthly', `${nextMonthKey}-01`, 'первого числа');

db.prepare(
  `INSERT INTO recurring_templates
    (user_id, title, account_id, category_id, type, amount, currency, frequency, next_date, comment)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
).run(userId, 'Подписка на музыку', card, fun, 'expense', 29900, 'RUB', 'monthly', `${currentMonth}-28`, null);

const counts = {
  operations: db.prepare('SELECT COUNT(*) AS n FROM transactions WHERE user_id = ?').get(userId).n,
  categories: db.prepare('SELECT COUNT(*) AS n FROM categories WHERE user_id = ?').get(userId).n,
  accounts: db.prepare('SELECT COUNT(*) AS n FROM accounts WHERE user_id = ?').get(userId).n,
};

console.log('[seed] готово');
console.log('[seed] вход:', EMAIL, '/', PASSWORD);
console.log('[seed]', counts);
db.close();
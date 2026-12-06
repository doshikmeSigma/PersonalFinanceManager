import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { notify, notifyError } from '../store/toast';
import { formatMoney, toMinor } from '../utils/money';
import { today } from '../utils/date';

export default function Directories() {
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [category, setCategory] = useState({ name: '', type: 'expense', color: '#2563eb' });
  const [account, setAccount] = useState({ name: '', currency: 'RUB', kind: 'card', initial_balance: '0' });
  const [transfer, setTransfer] = useState({ date: today(), account_id: '', target_account_id: '', amount: '', title: 'Перевод' });

  const load = () => {
    api.get('/categories').then(setCategories).catch(notifyError);
    api.get('/accounts?include_archived=true').then(setAccounts).catch(notifyError);
  };

  useEffect(load, []);

  const run = async (action, message) => {
    try {
      await action();
      notify(message);
      load();
    } catch (error) {
      notifyError(error);
    }
  };

  const addCategory = (event) => {
    event.preventDefault();
    run(() => api.post('/categories', category), 'Категория создана').then(() => setCategory({ name: '', type: 'expense', color: '#2563eb' }));
  };

  const addAccount = (event) => {
    event.preventDefault();
    run(
      () => api.post('/accounts', { ...account, initial_balance: toMinor(account.initial_balance) }),
      'Счёт создан'
    ).then(() => setAccount({ name: '', currency: 'RUB', kind: 'card', initial_balance: '0' }));
  };

  const addTransfer = (event) => {
    event.preventDefault();
    run(
      () => api.post('/transfers', {
        date: transfer.date,
        account_id: Number(transfer.account_id),
        target_account_id: Number(transfer.target_account_id),
        amount: toMinor(transfer.amount),
        title: transfer.title,
      }),
      'Перевод выполнен'
    );
  };

  return (
    <div>
      <div className="grid two">
        <div className="card">
          <h2>Категории</h2>
          <form onSubmit={addCategory} className="row">
            <input placeholder="Название" value={category.name} onChange={(e) => setCategory({ ...category, name: e.target.value })} required />
            <select value={category.type} onChange={(e) => setCategory({ ...category, type: e.target.value })}>
              <option value="expense">Расход</option>
              <option value="income">Доход</option>
            </select>
            <input type="color" value={category.color} onChange={(e) => setCategory({ ...category, color: e.target.value })} />
            <button className="primary small">Добавить</button>
          </form>
          <ul className="list">
            {categories.map((item) => (
              <li key={item.id} className="spread">
                <span>
                  <span className="tag" style={{ background: item.color }}>{item.type === 'income' ? 'доход' : 'расход'}</span>{' '}
                  {item.name}
                </span>
                <span>
                  <button className="small" onClick={() => {
                    const name = window.prompt('Новое название', item.name);
                    if (name) run(() => api.patch('/categories/' + item.id, { name: name }), 'Категория обновлена');
                  }}>Изменить</button>{' '}
                  <button className="small danger" onClick={() => run(() => api.del('/categories/' + item.id), 'Категория удалена')}>Удалить</button>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h2>Счета</h2>
          <form onSubmit={addAccount} className="row">
            <input placeholder="Название" value={account.name} onChange={(e) => setAccount({ ...account, name: e.target.value })} required />
            <select value={account.currency} onChange={(e) => setAccount({ ...account, currency: e.target.value })}>
              <option>RUB</option>
              <option>USD</option>
              <option>EUR</option>
            </select>
            <select value={account.kind} onChange={(e) => setAccount({ ...account, kind: e.target.value })}>
              <option value="card">Карта</option>
              <option value="cash">Наличные</option>
              <option value="savings">Накопления</option>
            </select>
            <input placeholder="Начальный остаток" value={account.initial_balance} onChange={(e) => setAccount({ ...account, initial_balance: e.target.value })} />
            <button className="primary small">Добавить</button>
          </form>
          <ul className="list">
            {accounts.map((item) => (
              <li key={item.id} className="spread">
                <span>
                  {item.name} {item.archived ? '(архив)' : ''}
                  <div className="muted">{formatMoney(item.balance, item.currency)}</div>
                </span>
                <span>
                  <button className="small" onClick={() => run(() => api.patch('/accounts/' + item.id, { archived: !item.archived }), 'Счёт обновлён')}>
                    {item.archived ? 'Вернуть' : 'В архив'}
                  </button>{' '}
                  <button className="small danger" onClick={() => run(() => api.del('/accounts/' + item.id), 'Счёт удалён')}>Удалить</button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card">
        <h2>Перевод между счетами</h2>
        <form onSubmit={addTransfer} className="row">
          <input type="date" value={transfer.date} onChange={(e) => setTransfer({ ...transfer, date: e.target.value })} />
          <select value={transfer.account_id} onChange={(e) => setTransfer({ ...transfer, account_id: e.target.value })} required>
            <option value="">Откуда</option>
            {accounts.filter((a) => !a.archived).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select value={transfer.target_account_id} onChange={(e) => setTransfer({ ...transfer, target_account_id: e.target.value })} required>
            <option value="">Куда</option>
            {accounts.filter((a) => !a.archived).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <input placeholder="Сумма" value={transfer.amount} onChange={(e) => setTransfer({ ...transfer, amount: e.target.value })} required />
          <button className="primary small">Перевести</button>
        </form>
        <div className="muted">Переводы не учитываются в доходах и расходах и не расходуют лимиты.</div>
      </div>
    </div>
  );
}
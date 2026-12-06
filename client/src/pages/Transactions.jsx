import React, { useEffect, useState } from 'react';
import { api, query } from '../api/client';
import Modal from '../components/Modal';
import { useSettings } from '../store/settings';
import { notify, notifyError } from '../store/toast';
import { formatMoney, toInput, toMinor } from '../utils/money';
import { today, formatDate } from '../utils/date';

function cleanFilters(filters) {
  const result = {};
  Object.keys(filters).forEach((key) => {
    const value = filters[key];
    if (value === '' || value === null || value === undefined) {
      return;
    }
    result[key] = key === 'category_id' || key === 'account_id' ? Number(value) : value;
  });
  return result;
}

const EMPTY = { date: today(), type: 'expense', amount: '', account_id: '', category_id: '', title: '', comment: '' };

export default function Transactions() {
  const savedFilters = useSettings((state) => state.filters);
  const updateSettings = useSettings((state) => state.update);
  const [filters, setFilters] = useState(savedFilters || { type: '', category_id: '', account_id: '', from: '', to: '', q: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0 });
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = () => {
    api.get('/transactions' + query({ ...filters, page: page, limit: 20 })).then(setData).catch(notifyError);
  };

  useEffect(load, [filters, page]);

  useEffect(() => {
    api.get('/categories').then(setCategories).catch(notifyError);
    api.get('/accounts').then(setAccounts).catch(notifyError);
  }, []);

  const changeFilter = (key) => (event) => {
    setPage(1);
    setFilters({ ...filters, [key]: event.target.value });
  };

  const saveFilters = async () => {
    try {
      const cleaned = cleanFilters(filters);
      await updateSettings({ filters: Object.keys(cleaned).length ? cleaned : null });
      notify('Фильтры сохранены');
    } catch (failure) {
      notifyError(failure);
    }
  };

  const openCreate = () => {
    setForm({ ...EMPTY, account_id: accounts[0] ? accounts[0].id : '', category_id: '' });
    setEditing('new');
    setError('');
  };

  const openEdit = (item) => {
    setForm({
      date: item.date,
      type: item.type,
      amount: toInput(item.amount),
      account_id: item.account.id,
      category_id: item.category ? item.category.id : '',
      title: item.title,
      comment: item.comment || '',
    });
    setEditing(item.id);
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      date: form.date,
      type: form.type,
      amount: toMinor(form.amount),
      account_id: Number(form.account_id),
      category_id: Number(form.category_id),
      title: form.title,
      comment: form.comment || null,
    };

    try {
      if (editing === 'new') {
        await api.post('/transactions', payload);
        notify('Операция добавлена');
      } else {
        await api.patch('/transactions/' + editing, payload);
        notify('Операция обновлена');
      }
      setEditing(null);
      load();
    } catch (failure) {
      setError(failure.message);
      notifyError(failure);
    }
  };

  const remove = async (item) => {
    if (!window.confirm('Удалить операцию?')) {
      return;
    }
    try {
      await api.del('/transactions/' + item.id);
      notify('Операция удалена');
      load();
    } catch (failure) {
      notifyError(failure);
    }
  };

  const pages = Math.max(1, Math.ceil(data.total / 20));
  const visibleCategories = categories.filter((item) => item.type === form.type);

  return (
    <div>
      <div className="card">
        <div className="spread">
          <h2>Операции</h2>
          <button className="primary small" onClick={openCreate}>Добавить</button>
        </div>
        <div className="row">
          <input placeholder="Поиск" value={filters.q || ''} onChange={changeFilter('q')} />
          <select value={filters.type || ''} onChange={changeFilter('type')}>
            <option value="">Все типы</option>
            <option value="income">Доходы</option>
            <option value="expense">Расходы</option>
            <option value="transfer">Переводы</option>
          </select>
          <select value={filters.category_id || ''} onChange={changeFilter('category_id')}>
            <option value="">Все категории</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select value={filters.account_id || ''} onChange={changeFilter('account_id')}>
            <option value="">Все счета</option>
            {accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <input type="date" value={filters.from || ''} onChange={changeFilter('from')} />
          <input type="date" value={filters.to || ''} onChange={changeFilter('to')} />
          <button className="small" onClick={saveFilters}>Сохранить фильтры</button>
        </div>
      </div>

      <div className="card">
        <ul className="list">
          {data.items.map((item) => (
            <li key={item.id} className="spread">
              <div>
                <div>{item.title || (item.category ? item.category.name : 'Перевод')}</div>
                <div className="muted">
                  {formatDate(item.date)} · {item.account.name}
                  {item.target_account ? ' → ' + item.target_account.name : ''}
                  {item.category ? ' · ' + item.category.name : ''}
                </div>
                {item.comment && <div className="muted">{item.comment}</div>}
              </div>
              <div>
                <div className={item.type === 'income' ? 'amount-in' : item.type === 'expense' ? 'amount-out' : ''}>
                  {formatMoney(item.amount, item.currency)}
                </div>
                {item.type !== 'transfer' && (
                  <span>
                    <button className="small" onClick={() => openEdit(item)}>Изменить</button>{' '}
                    <button className="small danger" onClick={() => remove(item)}>Удалить</button>
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
        {!data.items.length && <div className="muted">Операций не найдено</div>}
        <div className="row" style={{ marginTop: 10 }}>
          <button className="small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Назад</button>
          <span className="muted">Страница {page} из {pages}, всего {data.total}</span>
          <button className="small" disabled={page >= pages} onClick={() => setPage(page + 1)}>Вперёд</button>
        </div>
      </div>

      {editing !== null && (
        <Modal title={editing === 'new' ? 'Новая операция' : 'Изменение операции'} onClose={() => setEditing(null)}>
          <form onSubmit={submit}>
            <div className="field">
              <label>Дата</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div className="field">
              <label>Тип</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, category_id: '' })}>
                <option value="expense">Расход</option>
                <option value="income">Доход</option>
              </select>
            </div>
            <div className="field">
              <label>Сумма</label>
              <input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            </div>
            <div className="field">
              <label>Счёт</label>
              <select value={form.account_id} onChange={(e) => setForm({ ...form, account_id: e.target.value })} required>
                <option value="">Выберите</option>
                {accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Категория</label>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} required>
                <option value="">Выберите</option>
                {visibleCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Название</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="field">
              <label>Комментарий</label>
              <textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
            </div>
            {error && <div className="error-text">{error}</div>}
            <button className="primary">Сохранить</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
import React, { useEffect, useState } from 'react';
import { api, query } from '../api/client';
import Progress from '../components/Progress';
import { notify, notifyError } from '../store/toast';
import { formatMoney, toInput, toMinor } from '../utils/money';
import { currentPeriod } from '../utils/date';

export default function Budgets() {
  const [period, setPeriod] = useState(currentPeriod());
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ category_id: '', limit_amount: '' });

  const load = () => {
    api.get('/budgets' + query({ period: period })).then((data) => {
      setItems(data);
      data.forEach((item) => {
        if (item.state === 'exceeded') {
          notify('Превышен лимит: ' + (item.category ? item.category.name : 'общий'), 'warning');
        }
      });
    }).catch(notifyError);
  };

  useEffect(load, [period]);
  useEffect(() => {
    api.get('/categories?type=expense').then(setCategories).catch(notifyError);
  }, []);

  const run = async (action, message) => {
    try {
      await action();
      notify(message);
      load();
    } catch (error) {
      notifyError(error);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    run(() => api.post('/budgets', {
      period: period,
      category_id: form.category_id ? Number(form.category_id) : null,
      limit_amount: toMinor(form.limit_amount),
    }), 'Лимит установлен').then(() => setForm({ category_id: '', limit_amount: '' }));
  };

  return (
    <div>
      <div className="card row">
        <div>
          <label>Период</label>
          <input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} />
        </div>
      </div>

      <div className="card">
        <h2>Новый лимит</h2>
        <form onSubmit={submit} className="row">
          <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
            <option value="">Общий на период</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <input placeholder="Сумма лимита" value={form.limit_amount} onChange={(e) => setForm({ ...form, limit_amount: e.target.value })} required />
          <button className="primary small">Установить</button>
        </form>
      </div>

      {items.map((item) => (
        <div className="card" key={item.id}>
          <div className="spread">
            <h3>{item.category ? item.category.name : 'Все расходы'}</h3>
            <span>
              <button className="small" onClick={() => {
                const value = window.prompt('Новая сумма лимита', toInput(item.limit_amount));
                if (value) run(() => api.patch('/budgets/' + item.id, { limit_amount: toMinor(value) }), 'Лимит обновлён');
              }}>Изменить</button>{' '}
              <button className="small danger" onClick={() => run(() => api.del('/budgets/' + item.id), 'Лимит снят')}>Снять</button>
            </span>
          </div>
          <Progress state={item.state} progress={item.progress} />
          <div className="spread">
            <span className="muted">
              {formatMoney(item.spent_amount, item.currency)} из {formatMoney(item.limit_amount, item.currency)}
            </span>
            <span className={item.state === 'exceeded' ? 'amount-out' : 'muted'}>
              {Math.round(item.progress * 100)}% · остаток {formatMoney(item.remaining_amount, item.currency)}
            </span>
          </div>
          {item.unconverted_amount > 0 && (
            <div className="muted">Не пересчитано из-за отсутствия курса: {formatMoney(item.unconverted_amount, item.currency)}</div>
          )}
        </div>
      ))}
      {!items.length && <div className="card muted">Лимитов на этот период нет</div>}
    </div>
  );
}
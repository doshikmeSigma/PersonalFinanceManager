import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import { notify, notifyError } from '../store/toast';
import { formatMoney, toInput, toMinor } from '../utils/money';
import { today, formatDate } from '../utils/date';

const FREQUENCY_LABELS = {
  daily: 'ежедневно',
  weekly: 'еженедельно',
  monthly: 'ежемесячно',
  yearly: 'ежегодно',
};

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [result, setResult] = useState(null);
  const [report, setReport] = useState({ name: '', from: today().slice(0, 8) + '01', to: today(), group_by: 'month' });
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [template, setTemplate] = useState({ title: '', account_id: '', category_id: '', type: 'expense', amount: '', frequency: 'monthly', next_date: today() });

  const load = () => {
    api.get('/reports').then(setReports).catch(notifyError);
    api.get('/recurring').then(setTemplates).catch(notifyError);
  };

  useEffect(load, []);
  useEffect(() => {
    api.get('/categories').then(setCategories).catch(notifyError);
    api.get('/accounts').then(setAccounts).catch(notifyError);
  }, []);

  const run = async (action, message) => {
    try {
      const value = await action();
      notify(message);
      load();
      return value;
    } catch (error) {
      notifyError(error);
      return null;
    }
  };

  const saveReport = (event) => {
    event.preventDefault();
    run(() => api.post('/reports', {
      name: report.name,
      params: { from: report.from, to: report.to, group_by: report.group_by },
    }), 'Отчёт сохранён').then(() => setReport({ ...report, name: '' }));
  };

  const runReport = async (item) => {
    try {
      const data = await api.get('/reports/' + item.id + '/run');
      setResult(data);
    } catch (error) {
      notifyError(error);
    }
  };

  const addTemplate = (event) => {
    event.preventDefault();
    run(() => api.post('/recurring', {
      title: template.title,
      account_id: Number(template.account_id),
      category_id: Number(template.category_id),
      type: template.type,
      amount: toMinor(template.amount),
      frequency: template.frequency,
      next_date: template.next_date,
    }), 'Шаблон создан').then(() => setTemplate({ ...template, title: '', amount: '' }));
  };

  return (
    <div>
      <div className="card">
        <h2>Отчёты</h2>
        <form onSubmit={saveReport} className="row">
          <input placeholder="Название отчёта" value={report.name} onChange={(e) => setReport({ ...report, name: e.target.value })} required />
          <input type="date" value={report.from} onChange={(e) => setReport({ ...report, from: e.target.value })} />
          <input type="date" value={report.to} onChange={(e) => setReport({ ...report, to: e.target.value })} />
          <select value={report.group_by} onChange={(e) => setReport({ ...report, group_by: e.target.value })}>
            <option value="day">По дням</option>
            <option value="month">По месяцам</option>
          </select>
          <button className="primary small">Сохранить</button>
        </form>
        <ul className="list">
          {reports.map((item) => (
            <li key={item.id} className="spread">
              <span>
                {item.name}
                <div className="muted">{formatDate(item.params.from)} — {formatDate(item.params.to)}</div>
              </span>
              <span>
                <button className="small" onClick={() => runReport(item)}>Показать</button>{' '}
                <button className="small danger" onClick={() => run(() => api.del('/reports/' + item.id), 'Отчёт удалён')}>Удалить</button>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {result && (
        <div className="card">
          <h3>{result.report.name}</h3>
          <div className="row">
            <span className="amount-in">Доходы: {formatMoney(result.summary.income, result.summary.currency)}</span>
            <span className="amount-out">Расходы: {formatMoney(result.summary.expense, result.summary.currency)}</span>
          </div>
          <table>
            <tbody>
              {result.summary.by_category.map((item) => (
                <tr key={item.category_id}><td>{item.name}</td><td>{formatMoney(item.amount, result.summary.currency)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <div className="spread">
          <h2>Регулярные платежи</h2>
          <button className="small" onClick={() => run(() => api.post('/recurring/apply-due'), 'Наступившие платежи применены')}>Применить наступившие</button>
        </div>
        <form onSubmit={addTemplate} className="row">
          <input placeholder="Название" value={template.title} onChange={(e) => setTemplate({ ...template, title: e.target.value })} required />
          <select value={template.type} onChange={(e) => setTemplate({ ...template, type: e.target.value, category_id: '' })}>
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>
          <select value={template.account_id} onChange={(e) => setTemplate({ ...template, account_id: e.target.value })} required>
            <option value="">Счёт</option>
            {accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select value={template.category_id} onChange={(e) => setTemplate({ ...template, category_id: e.target.value })} required>
            <option value="">Категория</option>
            {categories.filter((item) => item.type === template.type).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <input placeholder="Сумма" value={template.amount} onChange={(e) => setTemplate({ ...template, amount: e.target.value })} required />
          <select value={template.frequency} onChange={(e) => setTemplate({ ...template, frequency: e.target.value })}>
            <option value="daily">Ежедневно</option>
            <option value="weekly">Еженедельно</option>
            <option value="monthly">Ежемесячно</option>
            <option value="yearly">Ежегодно</option>
          </select>
          <input type="date" value={template.next_date} onChange={(e) => setTemplate({ ...template, next_date: e.target.value })} />
          <button className="primary small">Создать</button>
        </form>
        <ul className="list">
          {templates.map((item) => (
            <li key={item.id} className="spread">
              <span>
                {item.title} {!item.active && '(отключён)'}
                <div className="muted">
                  {formatMoney(item.amount, item.currency)} · {FREQUENCY_LABELS[item.frequency]} · следующий платёж {formatDate(item.next_date)}
                </div>
              </span>
              <span>
                <button className="small" onClick={() => run(() => api.post('/recurring/' + item.id + '/apply'), 'Платёж применён')}>Применить</button>{' '}
                <button className="small" onClick={() => {
                  const value = window.prompt('Новая сумма', toInput(item.amount));
                  if (value) run(() => api.patch('/recurring/' + item.id, { amount: toMinor(value) }), 'Шаблон обновлён');
                }}>Изменить</button>{' '}
                <button className="small" onClick={() => run(() => api.patch('/recurring/' + item.id, { active: !item.active }), 'Шаблон обновлён')}>
                  {item.active ? 'Отключить' : 'Включить'}
                </button>{' '}
                <button className="small danger" onClick={() => run(() => api.del('/recurring/' + item.id), 'Шаблон удалён')}>Удалить</button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
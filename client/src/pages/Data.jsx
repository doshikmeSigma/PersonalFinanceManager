import React, { useEffect, useState } from 'react';
import { api, download, query } from '../api/client';
import { notify, notifyError } from '../store/toast';

export default function Data() {
  const [accounts, setAccounts] = useState([]);
  const [filters, setFilters] = useState({ type: '', from: '', to: '', q: '' });
  const [accountId, setAccountId] = useState('');
  const [dryRun, setDryRun] = useState(true);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/accounts').then(setAccounts).catch(notifyError);
  }, []);

  const exportCsv = async () => {
    try {
      await download('/export/csv' + query(filters), 'transactions.csv');
      notify('Файл выгружен');
    } catch (error) {
      notifyError(error);
    }
  };

  const importCsv = async (event) => {
    event.preventDefault();
    if (!file) {
      notify('Выберите файл', 'error');
      return;
    }
    const body = new FormData();
    body.append('file', file);
    setBusy(true);
    try {
      const data = await api.post('/import/csv' + query({ account_id: accountId, dry_run: dryRun ? 'true' : 'false' }), body);
      setResult(data);
      notify(dryRun ? 'Проверка выполнена' : 'Импорт завершён');
    } catch (error) {
      notifyError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid two">
      <div className="card">
        <h2>Экспорт CSV</h2>
        <div className="field">
          <label>Тип</label>
          <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
            <option value="">Все</option>
            <option value="income">Доходы</option>
            <option value="expense">Расходы</option>
            <option value="transfer">Переводы</option>
          </select>
        </div>
        <div className="field">
          <label>С даты</label>
          <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
        </div>
        <div className="field">
          <label>По дату</label>
          <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
        </div>
        <div className="field">
          <label>Поиск</label>
          <input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        </div>
        <button className="primary" onClick={exportCsv}>Скачать</button>
      </div>

      <div className="card">
        <h2>Импорт CSV</h2>
        <form onSubmit={importCsv}>
          <div className="field">
            <label>Файл</label>
            <input type="file" accept=".csv,text/csv" onChange={(e) => setFile(e.target.files[0])} />
          </div>
          <div className="field">
            <label>Счёт по умолчанию</label>
            <select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              <option value="">Брать из файла</option>
              {accounts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>
              <input type="checkbox" style={{ width: 'auto', marginRight: 6 }} checked={dryRun} onChange={(e) => setDryRun(e.target.checked)} />
              Только проверка, без записи
            </label>
          </div>
          <button className="primary" disabled={busy}>Загрузить</button>
        </form>

        {result && (
          <div style={{ marginTop: 12 }}>
            <div>Импортировано: {result.imported}</div>
            <div>Пропущено дубликатов: {result.skipped}</div>
            <div className="muted">Режим проверки: {result.dry_run ? 'да' : 'нет'}</div>
            {result.errors.length > 0 && (
              <table>
                <tbody>
                  {result.errors.map((item) => (
                    <tr key={item.line}><td>{item.line}</td><td>{item.reason}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
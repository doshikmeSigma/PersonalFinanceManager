import React from 'react';
import { useSettings } from '../store/settings';
import { useAuth } from '../store/auth';
import { notify, notifyError } from '../store/toast';

export default function Settings() {
  const currency = useSettings((state) => state.baseCurrency);
  const theme = useSettings((state) => state.theme);
  const update = useSettings((state) => state.update);
  const user = useAuth((state) => state.user);

  const change = async (patch, message) => {
    try {
      await update(patch);
      notify(message);
    } catch (error) {
      notifyError(error);
    }
  };

  return (
    <div className="card">
      <h2>Настройки</h2>
      <div className="muted">{user ? user.email : ''}</div>
      <div className="field" style={{ marginTop: 12 }}>
        <label>Основная валюта</label>
        <select value={currency} onChange={(e) => change({ base_currency: e.target.value }, 'Валюта сохранена')}>
          <option>RUB</option>
          <option>USD</option>
          <option>EUR</option>
        </select>
      </div>
      <div className="field">
        <label>Тема</label>
        <select value={theme} onChange={(e) => change({ theme: e.target.value }, 'Тема сохранена')}>
          <option value="light">Светлая</option>
          <option value="dark">Тёмная</option>
        </select>
      </div>
      <div className="muted">
        Валюта, тема и последние фильтры хранятся на сервере и восстанавливаются при следующем открытии.
      </div>
    </div>
  );
}
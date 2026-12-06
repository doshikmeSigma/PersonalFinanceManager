import React, { useState } from 'react';
import { useAuth } from '../store/auth';
import { notify } from '../store/toast';

export default function Login() {
  const login = useAuth((state) => state.login);
  const register = useAuth((state) => state.register);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        notify('Вход выполнен');
      } else {
        await register(form);
        notify('Аккаунт создан');
      }
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app">
      <div className="auth card">
        <h2>{mode === 'login' ? 'Вход' : 'Регистрация'}</h2>
        <form onSubmit={submit}>
          {mode === 'register' && (
            <div className="field">
              <label>Имя</label>
              <input value={form.name} onChange={change('name')} required />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={change('email')} required />
          </div>
          <div className="field">
            <label>Пароль</label>
            <input type="password" value={form.password} onChange={change('password')} required />
          </div>
          {error && <div className="error-text">{error}</div>}
          <button className="primary" disabled={busy}>
            {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
          </button>
        </form>
        <p className="muted">
          <button className="small" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Нет аккаунта? Регистрация' : 'Уже есть аккаунт? Вход'}
          </button>
        </p>
      </div>
    </div>
  );
}
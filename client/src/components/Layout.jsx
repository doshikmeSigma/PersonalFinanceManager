import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { useSettings } from '../store/settings';
import { notifyError } from '../store/toast';

const LINKS = [
  ['/', 'Дашборд'],
  ['/transactions', 'Операции'],
  ['/budgets', 'Бюджеты'],
  ['/directories', 'Счета и категории'],
  ['/reports', 'Отчёты'],
  ['/data', 'CSV'],
  ['/settings', 'Настройки'],
];

export default function Layout({ children }) {
  const user = useAuth((state) => state.user);
  const logout = useAuth((state) => state.logout);
  const theme = useSettings((state) => state.theme);
  const update = useSettings((state) => state.update);

  const toggleTheme = async () => {
    try {
      await update({ theme: theme === 'dark' ? 'light' : 'dark' });
    } catch (error) {
      notifyError(error);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-row">
          <span className="header-title">Личные финансы</span>
          <span className="header-tools">
            <button className="small" onClick={toggleTheme}>
              {theme === 'dark' ? 'Светлая' : 'Тёмная'}
            </button>
            <button className="small" onClick={logout}>Выйти</button>
          </span>
        </div>
        <nav className="nav">
          {LINKS.map(([path, label]) => (
            <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="muted">{user ? user.email : ''}</div>
      </header>
      {children}
    </div>
  );
}
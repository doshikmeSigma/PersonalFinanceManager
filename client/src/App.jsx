import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/auth';
import { useSettings } from './store/settings';
import Layout from './components/Layout';
import Toasts from './components/Toasts';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Directories from './pages/Directories';
import Reports from './pages/Reports';
import Data from './pages/Data';
import Settings from './pages/Settings';

export default function App() {
  const status = useAuth((state) => state.status);
  const restore = useAuth((state) => state.restore);
  const loadSettings = useSettings((state) => state.load);

  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    if (status === 'ready') {
      loadSettings();
    }
  }, [status, loadSettings]);

  if (status === 'loading') {
    return <div className="center">Загрузка…</div>;
  }

  return (
    <BrowserRouter>
      <Toasts />
      {status === 'anonymous' ? (
        <Routes>
          <Route path="*" element={<Login />} />
        </Routes>
      ) : (
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/directories" element={<Directories />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/data" element={<Data />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      )}
    </BrowserRouter>
  );
}
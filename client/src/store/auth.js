import { create } from 'zustand';
import { api, getToken, setToken } from '../api/client';

export const useAuth = create((set) => ({
  user: null,
  status: 'loading',

  restore: async () => {
    if (!getToken()) {
      set({ user: null, status: 'anonymous' });
      return;
    }
    try {
      const user = await api.get('/auth/me');
      set({ user: user, status: 'ready' });
    } catch (error) {
      setToken(null);
      set({ user: null, status: 'anonymous' });
    }
  },

  login: async (email, password) => {
    const data = await api.post('/auth/login', { email: email, password: password });
    setToken(data.token);
    set({ user: data.user, status: 'ready' });
  },

  register: async (payload) => {
    await api.post('/auth/register', payload);
    const data = await api.post('/auth/login', { email: payload.email, password: payload.password });
    setToken(data.token);
    set({ user: data.user, status: 'ready' });
  },

  logout: () => {
    setToken(null);
    set({ user: null, status: 'anonymous' });
  },
}));
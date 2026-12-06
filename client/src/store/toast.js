import { create } from 'zustand';

let counter = 0;

export const useToasts = create((set) => ({
  items: [],
  push: (message, type) => {
    counter += 1;
    const item = { id: counter, message: message, type: type || 'success' };
    set((state) => ({ items: state.items.concat([item]) }));
    setTimeout(() => {
      set((state) => ({ items: state.items.filter((entry) => entry.id !== item.id) }));
    }, 4500);
  },
  remove: (id) => set((state) => ({ items: state.items.filter((entry) => entry.id !== id) })),
}));

export function notify(message, type) {
  useToasts.getState().push(message, type);
}

export function notifyError(error) {
  useToasts.getState().push(error.message || 'Ошибка', 'error');
}
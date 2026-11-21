import { create } from 'zustand';

export const useToastStore = create((set) => ({
  toasts: [],
  addToast: (message, type = 'info', duration = 3500) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    set((state) => ({
      toasts: [...state.toasts, { id, message, type, duration }],
    }));
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }
  },
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));

export const toast = {
  success: (msg, dur) => useToastStore.getState().addToast(msg, 'success', dur),
  error: (msg, dur) => useToastStore.getState().addToast(msg, 'error', dur),
  info: (msg, dur) => useToastStore.getState().addToast(msg, 'info', dur),
  warning: (msg, dur) => useToastStore.getState().addToast(msg, 'warning', dur),
};


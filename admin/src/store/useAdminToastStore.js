import { create } from 'zustand';

export const useAdminToastStore = create((set) => ({
  toasts: [],
  addToast: (message, type = 'info', duration = 3000) => {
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

export const adminToast = {
  success: (msg, dur) => useAdminToastStore.getState().addToast(msg, 'success', dur),
  error: (msg, dur) => useAdminToastStore.getState().addToast(msg, 'error', dur),
  info: (msg, dur) => useAdminToastStore.getState().addToast(msg, 'info', dur),
  warning: (msg, dur) => useAdminToastStore.getState().addToast(msg, 'warning', dur),
};


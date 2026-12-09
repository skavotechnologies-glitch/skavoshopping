import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { adminAuthApi } from '../services/api';

export const useAdminAuthStore = create(
  persist(
    (set, get) => ({
      adminUser: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        try {
          set({ isLoading: true, error: null });
          const response = await adminAuthApi.login({ email, password });
          const { user, token } = response;

          set({
            adminUser: user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });

          return { success: true, user, token };
        } catch (err) {
          const message = err.message || 'Authentication failed. Please verify admin credentials.';
          set({ isLoading: false, error: message });
          return { success: false, message };
        }
      },

      logout: async () => {
        try {
          await adminAuthApi.logout();
        } catch (e) {
        } finally {
          set({
            adminUser: null,
            token: null,
            isAuthenticated: false,
            error: null,
          });
          try {
            localStorage.removeItem('technova_admin_session_v1');
          } catch (e) {}
        }
      },

      checkSession: async () => {
        const { token, adminUser, login } = get();

        // If we already have a valid Spring Boot JWT token, verify structure
        if (token && typeof token === 'string' && token.startsWith('eyJ') && adminUser) {
          set({ isAuthenticated: true });
          return true;
        }

        // In local development mode only, auto-authenticate with pre-configured admin credentials
        if (import.meta.env.DEV) {
          try {
            const res = await login('admin@technova.com', 'Admin@2026!');
            if (res.success) {
              return true;
            }
          } catch (e) {
            console.warn('[AdminAuthStore] Dev auto-login failed:', e);
          }
        }

        set({ isAuthenticated: false, adminUser: null, token: null });
        return false;
      },
    }),
    {
      name: 'technova_admin_session_v1',
    }
  )
);

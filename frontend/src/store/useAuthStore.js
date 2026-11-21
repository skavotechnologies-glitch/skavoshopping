import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../services/api';
import { useCartStore } from './useCartStore';
import { useWishlistStore } from './useWishlistStore';
import { toast } from './useToastStore';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        try {
          set({ isLoading: true, error: null });
          const response = await authApi.login({ email, password });
          const { user, token } = response;

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });

          toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`);

          // Automatically merge local guest cart with customer's server cart
          await useCartStore.getState().mergeGuestCart();
          // Sync wishlist
          await useWishlistStore.getState().fetchWishlist();

          return { success: true };
        } catch (err) {
          const message = err.message || 'Invalid email or password';
          set({ isLoading: false, error: message });
          toast.error(message);
          return { success: false, message };
        }
      },

      register: async (registerData) => {
        try {
          set({ isLoading: true, error: null });
          const response = await authApi.register(registerData);
          const { user, token } = response;

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });

          toast.success(`Account created successfully! Welcome to TECHNOVA.`);

          // Merge guest cart
          await useCartStore.getState().mergeGuestCart();

          return { success: true };
        } catch (err) {
          const message = err.message || 'Registration failed';
          set({ isLoading: false, error: message });
          toast.error(message);
          return { success: false, message };
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch (e) {
          // Ignore API error on logout
        } finally {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            error: null,
          });
          toast.info('You have been signed out');
        }
      },

      checkAuth: async () => {
        const { token } = get();
        if (!token) return;
        try {
          const user = await authApi.getMe();
          set({ user, isAuthenticated: true });
        } catch (e) {
          // Token expired or invalid
          set({ user: null, token: null, isAuthenticated: false });
        }
      },

      updateUser: (updatedUser) => {
        set({ user: { ...get().user, ...updatedUser } });
      },
    }),
    {
      name: 'technova_auth_storage',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);


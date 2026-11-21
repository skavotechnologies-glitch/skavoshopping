import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { customerApi } from '../services/api';
import { toast } from './useToastStore';

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: ['prod-1', 'prod-5'], // Default wishlist seeds
      isLoading: false,

      isInWishlist: (productId) => {
        return get().items.includes(productId);
      },

      toggleWishlist: async (product, isAuthenticated = false) => {
        const productId = product.id || product;
        const exists = get().items.includes(productId);
        const newItems = exists
          ? get().items.filter((id) => id !== productId)
          : [...get().items, productId];

        set({ items: newItems });

        if (exists) {
          toast.info(`Removed ${product.title || 'item'} from wishlist`);
          if (isAuthenticated) {
            try {
              await customerApi.removeFromWishlist(productId);
            } catch (e) {
              console.error('Failed to sync wishlist removal with backend', e);
            }
          }
        } else {
          toast.success(`Saved ${product.title || 'item'} to wishlist`);
          if (isAuthenticated) {
            try {
              await customerApi.addToWishlist(productId);
            } catch (e) {
              console.error('Failed to sync wishlist addition with backend', e);
            }
          }
        }
      },

      fetchWishlist: async () => {
        try {
          set({ isLoading: true });
          const res = await customerApi.getWishlist();
          if (Array.isArray(res)) {
            set({ items: res.map((p) => p.id) });
          }
        } catch (e) {
          // If guest, keep local
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'technova_wishlist_storage',
    }
  )
);


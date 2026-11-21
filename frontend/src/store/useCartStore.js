import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cartApi } from '../services/api';
import { toast } from './useToastStore';

const GUEST_CART_STORAGE_KEY = 'technova_guest_cart_v1';

const getAuthToken = () => {
  try {
    const authStorage = localStorage.getItem('technova_auth_v1');
    if (authStorage) {
      const parsed = JSON.parse(authStorage);
      return parsed.state?.token || null;
    }
  } catch (e) {}
  return null;
};

export const useCartStore = create(
  persist(
    (set, get) => ({
      cart: {
        items: [],
        subtotal: 0,
        shippingFee: 0,
        totalPayable: 0,
        totalItems: 0,
      },
      isLoading: false,
      cartError: null,

      // Initialize or refresh cart from backend
      fetchCart: async () => {
        const token = getAuthToken();
        if (!token) {
          // Calculate local guest cart
          const items = get().cart?.items || [];
          const subtotal = items.reduce((acc, it) => acc + (it.unitPrice || (it.subtotal / (it.quantity || 1)) || 0) * (it.quantity || 1), 0);
          const shippingFee = subtotal > 999 || subtotal === 0 ? 0 : 99;
          const totalPayable = subtotal + shippingFee;
          const totalItems = items.reduce((acc, it) => acc + (it.quantity || 1), 0);
          set({
            cart: {
              ...get().cart,
              items,
              subtotal,
              shippingFee,
              totalPayable,
              totalItems,
            },
            isLoading: false,
          });
          return;
        }

        try {
          set({ isLoading: true, cartError: null });
          const backendCart = await cartApi.getCart();
          set({ cart: backendCart, isLoading: false });
        } catch (error) {
          console.error('Failed to fetch cart from backend', error);
          set({ isLoading: false, cartError: error.message });
        }
      },

      // Add item to cart (recalculated by backend when authenticated, or locally for guest)
      addToCart: async (product, variant = null, quantity = 1) => {
        const token = getAuthToken();
        const variantId = variant?.id || product?.variants?.[0]?.id || null;
        const productId = product.id;
        const prodTitle = product.name || product.title;

        if (!token) {
          // Guest local cart
          const items = [...(get().cart?.items || [])];
          const existingIdx = items.findIndex(
            (i) => (i.productId === productId || i.product?.id === productId) &&
                   (i.variantId === variantId || i.variant?.id === variantId)
          );

          const price = variant?.price || (Number(product.sellingPrice) + Number(variant?.additionalPrice || 0));

          if (existingIdx > -1) {
            items[existingIdx].quantity += quantity;
            items[existingIdx].subtotal = items[existingIdx].quantity * price;
          } else {
            items.push({
              id: 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
              productId,
              variantId,
              product,
              variant,
              quantity,
              unitPrice: price,
              subtotal: price * quantity,
            });
          }

          const subtotal = items.reduce((acc, it) => acc + (it.unitPrice || 0) * it.quantity, 0);
          const shippingFee = subtotal > 999 || subtotal === 0 ? 0 : 99;
          const totalPayable = subtotal + shippingFee;
          const totalItems = items.reduce((acc, it) => acc + it.quantity, 0);

          set({
            cart: {
              ...get().cart,
              items,
              subtotal,
              shippingFee,
              totalPayable,
              totalItems,
            },
            isLoading: false,
          });
          toast.success(`Added ${prodTitle} to your bag`);
          return true;
        }

        try {
          set({ isLoading: true });
          const updatedCart = await cartApi.addItem({
            productId,
            variantId,
            quantity,
          });

          set({ cart: updatedCart, isLoading: false });
          toast.success(`Added ${prodTitle} to your bag`);
          return true;
        } catch (error) {
          console.error('Failed to add item to cart', error);
          toast.error(error.message || 'Could not add item to cart');
          set({ isLoading: false, cartError: error.message });
          return false;
        }
      },

      // Update quantity
      updateQuantity: async (itemId, quantity) => {
        if (quantity < 1) return;
        const token = getAuthToken();

        if (!token) {
          const items = (get().cart?.items || []).map((it) => {
            if (it.id === itemId) {
              const unitPrice = it.unitPrice || (it.subtotal / it.quantity) || 0;
              return { ...it, quantity, subtotal: unitPrice * quantity };
            }
            return it;
          });
          const subtotal = items.reduce((acc, it) => acc + (it.unitPrice || 0) * it.quantity, 0);
          const shippingFee = subtotal > 999 || subtotal === 0 ? 0 : 99;
          const totalPayable = subtotal + shippingFee;
          const totalItems = items.reduce((acc, it) => acc + it.quantity, 0);

          set({
            cart: { ...get().cart, items, subtotal, shippingFee, totalPayable, totalItems },
            isLoading: false,
          });
          return;
        }

        try {
          set({ isLoading: true });
          const updatedCart = await cartApi.updateItem(itemId, { quantity });
          set({ cart: updatedCart, isLoading: false });
        } catch (error) {
          console.error('Failed to update cart quantity', error);
          toast.error(error.message || 'Failed to update quantity');
          set({ isLoading: false });
        }
      },

      // Remove single item
      removeFromCart: async (itemId, itemTitle = '') => {
        const token = getAuthToken();

        if (!token) {
          const items = (get().cart?.items || []).filter((it) => it.id !== itemId);
          const subtotal = items.reduce((acc, it) => acc + (it.unitPrice || 0) * it.quantity, 0);
          const shippingFee = subtotal > 999 || subtotal === 0 ? 0 : 99;
          const totalPayable = subtotal + shippingFee;
          const totalItems = items.reduce((acc, it) => acc + it.quantity, 0);

          set({
            cart: { ...get().cart, items, subtotal, shippingFee, totalPayable, totalItems },
            isLoading: false,
          });
          toast.info(itemTitle ? `Removed ${itemTitle} from bag` : 'Item removed');
          return;
        }

        try {
          set({ isLoading: true });
          const updatedCart = await cartApi.removeItem(itemId);
          set({ cart: updatedCart, isLoading: false });
          toast.info(itemTitle ? `Removed ${itemTitle} from bag` : 'Item removed');
        } catch (error) {
          console.error('Failed to remove item from cart', error);
          toast.error('Failed to remove item');
          set({ isLoading: false });
        }
      },

      // Clear cart
      clearCart: async () => {
        const token = getAuthToken();
        const emptyState = {
          items: [],
          subtotal: 0,
          shippingFee: 0,
          totalPayable: 0,
          totalItems: 0,
        };

        if (!token) {
          set({ cart: emptyState });
          return;
        }

        try {
          const emptyCart = await cartApi.clearCart();
          set({ cart: emptyCart || emptyState });
        } catch (error) {
          console.error('Failed to clear cart', error);
          set({ cart: emptyState });
        }
      },

      // Merge guest cart on login
      mergeGuestCart: async () => {
        try {
          const localState = get().cart;
          if (localState.items && localState.items.length > 0) {
            const guestPayload = localState.items.map((i) => ({
              productId: i.productId || i.product?.id,
              variantId: i.variantId || i.variant?.id,
              quantity: i.quantity,
            }));
            const mergedCart = await cartApi.mergeCart(guestPayload);
            set({ cart: mergedCart });
            toast.info('Your cart has been synchronized with your account');
          }
        } catch (error) {
          console.error('Failed to merge guest cart', error);
        }
      },
    }),
    {
      name: GUEST_CART_STORAGE_KEY,
      version: 1,
      partialize: (state) => ({ cart: state.cart }),
    }
  )
);


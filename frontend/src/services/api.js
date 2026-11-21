import axios from 'axios';
import { handleMockRequest } from './mockBackend';

// Base URL configured from environment variable (falls back to Vite proxy /api/v1)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 8000,
});

// Request Interceptor: Attach JWT bearer token if user is signed in
apiClient.interceptors.request.use(
  (config) => {
    try {
      const storedAuth = localStorage.getItem('technova_auth_storage');
      if (storedAuth) {
        const parsed = JSON.parse(storedAuth);
        const token = parsed?.state?.token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (e) {
      // Ignore parse errors
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Seamlessly unwrap Spring Boot ApiResponse envelope and fallback to client mock simulation if offline
apiClient.interceptors.response.use(
  (response) => {
    const resData = response.data;
    if (resData && typeof resData === 'object' && 'data' in resData && typeof resData.success === 'boolean') {
      return resData.data;
    }
    return resData;
  },
  async (error) => {
    // If backend is unreachable (ECONNREFUSED, ERR_NETWORK, Network Error, timeout, 404 while backend isn't up)
    const isNetworkError =
      !error.response ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED' ||
      error.message?.includes('Network Error');

    if (isNetworkError) {
      console.info(`[TECHNOVA API] Spring Boot backend at ${BASE_URL} is offline. Routing through simulated backend engine.`);
      try {
        const mockRes = await handleMockRequest(error.config);
        if (mockRes.status >= 200 && mockRes.status < 300) {
          return mockRes.data;
        } else {
          return Promise.reject(new Error(mockRes.data?.message || 'Request failed'));
        }
      } catch (mockErr) {
        return Promise.reject(mockErr);
      }
    }

    // If 401 Unauthorized (JWT expired or invalid credentials), clear invalid session
    if (error.response?.status === 401) {
      try {
        const storedAuth = localStorage.getItem('technova_auth_storage');
        if (storedAuth) {
          const parsed = JSON.parse(storedAuth);
          if (parsed.state) {
            parsed.state.token = null;
            parsed.state.user = null;
            parsed.state.isAuthenticated = false;
            localStorage.setItem('technova_auth_storage', JSON.stringify(parsed));
          }
        }
      } catch (e) {}
    }

    // Return backend error message if available
    const errorMsg = error.response?.data?.message || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(errorMsg));
  }
);

// Modular API services

export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  register: (userData) => apiClient.post('/auth/register', userData),
  logout: () => apiClient.post('/auth/logout'),
  getMe: () => apiClient.get('/auth/me'),
};

export const productApi = {
  getProducts: (params = {}) => apiClient.get('/products', { params }),
  getProductById: (id) => apiClient.get(`/products/${id}`),
  getProductBySlug: (slug) => apiClient.get(`/products/${slug}`),
  getFeatured: () => apiClient.get('/products/featured'),
  getBestSellers: () => apiClient.get('/products/best-sellers'),
  getNewArrivals: () => apiClient.get('/products/new-arrivals'),
  getTrending: () => apiClient.get('/products/trending'),
  getDeals: () => apiClient.get('/products/deals'),
};

export const categoryApi = {
  getCategories: () => apiClient.get('/categories'),
};

export const brandApi = {
  getBrands: () => apiClient.get('/brands'),
};

export const bannerApi = {
  getBanners: () => apiClient.get('/banners'),
};

export const couponApi = {
  validate: (code, subtotal) => apiClient.post('/coupons/validate', { code, subtotal }),
};

export const cartApi = {
  getCart: () => apiClient.get('/cart'),
  addItem: (data) => apiClient.post('/cart/items', data),
  updateItem: (itemId, data) => apiClient.put(`/cart/items/${itemId}`, data),
  removeItem: (itemId) => apiClient.delete(`/cart/items/${itemId}`),
  clearCart: () => apiClient.delete('/cart/clear'),
  mergeCart: (guestCartItems) => apiClient.post('/cart/merge', { items: guestCartItems }),
  applyCoupon: (code) => apiClient.post('/cart/apply-coupon', { code }),
};

export const orderApi = {
  createOrder: (orderPayload) => apiClient.post('/orders', orderPayload),
  createGuestOrder: (orderPayload) => apiClient.post('/orders/guest', orderPayload),
  getOrders: () => apiClient.get('/orders'),
  getOrderById: (orderId) => apiClient.get(`/orders/${orderId}`),
  getGuestOrder: (orderNumber, email) => apiClient.get(`/orders/guest/${orderNumber}`, { params: { email } }),
  trackOrder: (orderId) => apiClient.get(`/orders/${orderId}/track`),
  cancelOrder: (orderId, reason) => apiClient.put(`/orders/${orderId}/cancel`, { reason }),
};

export const paymentApi = {
  createRazorpayOrder: (payload) => apiClient.post('/payments/razorpay/create-order', payload),
  verifyRazorpay: (verificationData) => apiClient.post('/payments/razorpay/verify', verificationData),
  confirmCod: (payload) => apiClient.post('/payments/cod', payload),
};

export const customerApi = {
  getProfile: () => apiClient.get('/customers/me/profile'),
  updateProfile: (profileData) => apiClient.put('/customers/me/profile', profileData),
  getAddresses: () => apiClient.get('/customers/me/addresses'),
  addAddress: (addressData) => apiClient.post('/customers/me/addresses', addressData),
  deleteAddress: (id) => apiClient.delete(`/customers/me/addresses/${id}`),
  getWishlist: () => apiClient.get('/customers/me/wishlist'),
  addToWishlist: (productId) => apiClient.post('/customers/me/wishlist', { productId }),
  removeFromWishlist: (productId) => apiClient.delete(`/customers/me/wishlist/${productId}`),
};

export const reviewApi = {
  getReviews: (productId) => apiClient.get('/reviews', { params: { productId } }),
  addReview: (reviewData) => apiClient.post('/reviews', reviewData),
};


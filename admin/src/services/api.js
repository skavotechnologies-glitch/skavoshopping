import axios from 'axios';
import { handleAdminMockRequest } from './adminMockBackend';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const adminClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 8000,
});

// Attach Admin JWT Token
adminClient.interceptors.request.use(
  (config) => {
    try {
      const stored = localStorage.getItem('technova_admin_session_v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        const token = parsed?.state?.token || parsed?.token;
        if (token && typeof token === 'string' && token !== 'admin-jwt-initial-session') {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (e) {}
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Seamlessly unwrap Spring Boot ApiResponse envelope and fallback to simulated admin database if offline
adminClient.interceptors.response.use(
  (response) => {
    const resData = response.data;
    if (resData && typeof resData === 'object' && 'data' in resData && typeof resData.success === 'boolean') {
      return resData.data;
    }
    return resData;
  },
  async (error) => {
    if (error.response?.status === 401) {
      console.warn('[TECHNOVA Admin API] 401 Unauthorized encountered. Session expired or missing admin permissions.');
      try {
        localStorage.removeItem('technova_admin_session_v1');
      } catch (e) {}
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/admin/login';
      }
      return Promise.reject(new Error('Session expired or unauthorized. Please sign in again.'));
    }

    const isNetworkError =
      !error.response ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED' ||
      error.message?.includes('Network Error');

    if (isNetworkError) {
      console.info(`[TECHNOVA Admin API] Backend at ${BASE_URL} is offline. Routing to local admin store.`);
      try {
        const mockRes = await handleAdminMockRequest(error.config);
        if (mockRes.status >= 200 && mockRes.status < 300) {
          return mockRes.data;
        } else {
          return Promise.reject(new Error(mockRes.data?.message || 'Admin operation failed'));
        }
      } catch (mockErr) {
        return Promise.reject(mockErr);
      }
    }

    const message = error.response?.data?.message || error.message || 'Server error occurred';
    return Promise.reject(new Error(message));
  }
);

// Modular Admin APIs
export const adminAuthApi = {
  login: (credentials) => adminClient.post('/admin/auth/login', credentials),
  logout: () => adminClient.post('/admin/auth/logout'),
};

export const adminDashboardApi = {
  getOverview: (params) => adminClient.get('/admin/dashboard', { params }),
};

export const adminProductApi = {
  getProducts: (params) => adminClient.get('/admin/products', { params }),
  createProduct: (data) => adminClient.post('/admin/products', data),
  updateProduct: (id, data) => adminClient.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => adminClient.delete(`/admin/products/${id}`),
};

export const adminCategoryApi = {
  getCategories: () => adminClient.get('/categories'),
  createCategory: (data) => adminClient.post('/admin/categories', data),
  updateCategory: (id, data) => adminClient.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => adminClient.delete(`/admin/categories/${id}`),
};

export const adminBrandApi = {
  getBrands: () => adminClient.get('/brands'),
  createBrand: (data) => adminClient.post('/admin/brands', data),
  updateBrand: (id, data) => adminClient.put(`/admin/brands/${id}`, data),
  deleteBrand: (id) => adminClient.delete(`/admin/brands/${id}`),
};

export const adminOrderApi = {
  getOrders: (params) => adminClient.get('/admin/orders', { params }),
  getOrderById: (id) => adminClient.get(`/admin/orders/${id}`),
  updateStatus: (id, data) => {
    const payload = typeof data === 'string' ? { status: data, nextStatus: data } : data;
    return adminClient.put(`/admin/orders/${id}/status`, payload);
  },
  confirmPayment: (id) => adminClient.post(`/admin/orders/${id}/confirm-payment`),
  cancelOrder: (id, reason) => adminClient.put(`/admin/orders/${id}/cancel`, { reason }),
};

export const adminCustomerApi = {
  getCustomers: (params) => adminClient.get('/admin/customers', { params }),
  updateStatus: (id, status) => adminClient.put(`/admin/customers/${id}/status`, { status }),
};

export const adminInventoryApi = {
  getInventory: () => adminClient.get('/admin/products'),
  adjustStock: (data) => adminClient.post('/admin/inventory/adjust', data),
  getLogs: () => adminClient.get('/admin/inventory/logs'),
};

export const adminCouponApi = {
  getCoupons: () => adminClient.get('/admin/coupons'),
  createCoupon: (data) => adminClient.post('/admin/coupons', data),
  deleteCoupon: (id) => adminClient.delete(`/admin/coupons/${id}`),
};

export const adminReviewApi = {
  getReviews: () => adminClient.get('/admin/reviews'),
  updateStatus: (id, status) => adminClient.put(`/admin/reviews/${id}/status`, { status }),
  deleteReview: (id) => adminClient.delete(`/admin/reviews/${id}`),
};

export const adminBannerApi = {
  getBanners: () => adminClient.get('/admin/banners'),
  createBanner: (data) => adminClient.post('/admin/banners', data),
  deleteBanner: (id) => adminClient.delete(`/admin/banners/${id}`),
};

export const adminAnalyticsApi = {
  getAnalytics: (params) => adminClient.get('/admin/analytics', { params }),
};

export const adminSettingsApi = {
  getSettings: () => adminClient.get('/admin/settings'),
  updateSettings: (data) => adminClient.put('/admin/settings', data),
};


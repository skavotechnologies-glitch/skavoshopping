import React, { Suspense, lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import ErrorBoundary from '../components/common/ErrorBoundary';

// Storefront Pages
import HomePage from '../pages/Home';
import ShopPage from '../pages/Shop';
import ProductDetailsPage from '../pages/ProductDetails';
import CartPage from '../pages/Cart';
import CheckoutPage from '../pages/Checkout';
import OrderSuccessPage from '../pages/Orders/OrderSuccess';
import OrdersPage from '../pages/Orders';
import OrderDetailsPage from '../pages/Orders/OrderDetails';
import WishlistPage from '../pages/Wishlist';
import ProfilePage from '../pages/Profile';
import LoginPage from '../pages/Login';
import RegisterPage from '../pages/Register';
import AboutPage from '../pages/About';
import ContactPage from '../pages/Contact';
import FAQPage from '../pages/FAQ';
import ShippingPolicyPage from '../pages/Policies/ShippingPolicy';
import ReturnPolicyPage from '../pages/Policies/ReturnPolicy';
import PrivacyPolicyPage from '../pages/Policies/PrivacyPolicy';
import TermsPolicyPage from '../pages/Policies/TermsPolicy';
import NotFoundPage from '../pages/NotFound';

// Unified Admin Operations Console (lazy-loaded)
const AdminLayout = lazy(() => import('../admin/components/layout/AdminLayout'));
const AdminErrorBoundary = lazy(() => import('../admin/components/common/AdminErrorBoundary'));
const AdminLoginPage = lazy(() => import('../admin/pages/Login'));
const AdminUnauthorizedPage = lazy(() => import('../admin/pages/Unauthorized'));
const AdminDashboardPage = lazy(() => import('../admin/pages/Dashboard'));
const AdminProductsPage = lazy(() => import('../admin/pages/Products'));
const AdminCategoriesPage = lazy(() => import('../admin/pages/Categories'));
const AdminBrandsPage = lazy(() => import('../admin/pages/Brands'));
const AdminOrdersPage = lazy(() => import('../admin/pages/Orders'));
const AdminCustomersPage = lazy(() => import('../admin/pages/Customers'));
const AdminInventoryPage = lazy(() => import('../admin/pages/Inventory'));
const AdminCouponsPage = lazy(() => import('../admin/pages/Coupons'));
const AdminReviewsPage = lazy(() => import('../admin/pages/Reviews'));
const AdminAnalyticsPage = lazy(() => import('../admin/pages/Analytics'));
const AdminBannersPage = lazy(() => import('../admin/pages/Banners'));
const AdminSettingsPage = lazy(() => import('../admin/pages/Settings'));

function AdminLoader({ children }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400 font-medium">Loading Atelier Operations Console...</p>
          </div>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'product/:id', element: <ProductDetailsPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'order-success/:orderId', element: <OrderSuccessPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'orders/:orderId', element: <OrderDetailsPage /> },
      { path: 'wishlist', element: <WishlistPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'faq', element: <FAQPage /> },
      { path: 'shipping-policy', element: <ShippingPolicyPage /> },
      { path: 'return-policy', element: <ReturnPolicyPage /> },
      { path: 'privacy-policy', element: <PrivacyPolicyPage /> },
      { path: 'terms', element: <TermsPolicyPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin/login',
    element: (
      <AdminLoader>
        <AdminLoginPage />
      </AdminLoader>
    ),
  },
  {
    path: '/admin/unauthorized',
    element: (
      <AdminLoader>
        <AdminUnauthorizedPage />
      </AdminLoader>
    ),
  },
  {
    path: '/admin',
    element: (
      <AdminLoader>
        <AdminLayout />
      </AdminLoader>
    ),
    errorElement: (
      <AdminLoader>
        <AdminErrorBoundary />
      </AdminLoader>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: 'dashboard', element: <AdminLoader><AdminDashboardPage /></AdminLoader> },
      { path: 'products', element: <AdminLoader><AdminProductsPage /></AdminLoader> },
      { path: 'categories', element: <AdminLoader><AdminCategoriesPage /></AdminLoader> },
      { path: 'brands', element: <AdminLoader><AdminBrandsPage /></AdminLoader> },
      { path: 'orders', element: <AdminLoader><AdminOrdersPage /></AdminLoader> },
      { path: 'orders/:orderId', element: <AdminLoader><AdminOrdersPage /></AdminLoader> },
      { path: 'customers', element: <AdminLoader><AdminCustomersPage /></AdminLoader> },
      { path: 'inventory', element: <AdminLoader><AdminInventoryPage /></AdminLoader> },
      { path: 'coupons', element: <AdminLoader><AdminCouponsPage /></AdminLoader> },
      { path: 'reviews', element: <AdminLoader><AdminReviewsPage /></AdminLoader> },
      { path: 'analytics', element: <AdminLoader><AdminAnalyticsPage /></AdminLoader> },
      { path: 'banners', element: <AdminLoader><AdminBannersPage /></AdminLoader> },
      { path: 'settings', element: <AdminLoader><AdminSettingsPage /></AdminLoader> },
      { path: '*', element: <Navigate to="/admin/dashboard" replace /> },
    ],
  },
]);


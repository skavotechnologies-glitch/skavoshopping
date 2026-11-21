import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AdminLayout from '../components/layout/AdminLayout';
import AdminErrorBoundary from '../components/common/AdminErrorBoundary';

// Pages
import AdminLoginPage from '../pages/Login';
import DashboardPage from '../pages/Dashboard';
import ProductsPage from '../pages/Products';
import CategoriesPage from '../pages/Categories';
import BrandsPage from '../pages/Brands';
import OrdersPage from '../pages/Orders';
import CustomersPage from '../pages/Customers';
import InventoryPage from '../pages/Inventory';
import CouponsPage from '../pages/Coupons';
import ReviewsPage from '../pages/Reviews';
import AnalyticsPage from '../pages/Analytics';
import BannersPage from '../pages/Banners';
import SettingsPage from '../pages/Settings';
import UnauthorizedPage from '../pages/Unauthorized';

export const adminRouter = createBrowserRouter([
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
  },
  {
    path: '/admin/unauthorized',
    element: <UnauthorizedPage />,
  },
  {
    path: '/',
    element: <Navigate to="/admin/dashboard" replace />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <AdminErrorBoundary />,
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'brands', element: <BrandsPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'orders/:orderId', element: <OrdersPage /> },
      { path: 'customers', element: <CustomersPage /> },
      { path: 'inventory', element: <InventoryPage /> },
      { path: 'coupons', element: <CouponsPage /> },
      { path: 'reviews', element: <ReviewsPage /> },
      { path: 'analytics', element: <AnalyticsPage /> },
      { path: 'banners', element: <BannersPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/admin/dashboard" replace /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/admin/dashboard" replace />,
  },
]);


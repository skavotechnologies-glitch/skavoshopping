import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import ErrorBoundary from '../components/common/ErrorBoundary';

// Pages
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

const ADMIN_CONSOLE_URL = import.meta.env.VITE_ADMIN_URL || 'https://skavoshopping-8thw.vercel.app';

function AdminPortalRedirect() {
  React.useEffect(() => {
    window.location.replace(`${ADMIN_CONSOLE_URL}/admin/dashboard`);
  }, []);
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-3">
      <p className="text-sm font-bold text-zinc-900">Redirecting to Admin Operations Console...</p>
      <a href={`${ADMIN_CONSOLE_URL}/admin/dashboard`} className="btn-primary text-xs">
        Open Admin Portal
      </a>
    </div>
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
      { path: 'admin/*', element: <AdminPortalRedirect /> },
      { path: 'admin', element: <AdminPortalRedirect /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);


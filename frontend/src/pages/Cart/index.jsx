import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/useCartStore';
import { formatCurrency } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Tag,
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
  Check,
  AlertTriangle,
} from 'lucide-react';

export default function CartPage() {
  const navigate = useNavigate();
  const {
    cart,
    fetchCart,
    updateQuantity,
    removeFromCart,
    isLoading,
  } = useCartStore();

  useEffect(() => {
    fetchCart();
  }, []);

  const items = cart?.items || [];
  const isEmpty = items.length === 0;

  if (isEmpty && !isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your Shopping Bag is Empty"
          description="Looks like you haven't added any bespoke suits, linen shirts, or handcrafted shoes yet."
          actionText="Explore Menswear Catalog"
          actionLink="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-stone-900 tracking-tight">
            Shopping Bag
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Review your tailored wardrobe pieces before proceeding to secure checkout.
          </p>
        </div>

        <Link
          to="/shop"
          className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 self-start sm:self-auto"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Cart Items List (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => {
            const product = item.product || {};
            const variant = item.variant;
            const isLowStock = product.stockQuantity && product.stockQuantity <= 5;

            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition-all"
              >
                {/* Product Image & Info */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <Link
                    to={`/product/${product.slug || product.id}`}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-50 p-2 border border-slate-100 flex items-center justify-center shrink-0 hover:opacity-90"
                  >
                    <img
                      src={product.primaryImage || product.thumbnail || (typeof product.images?.[0] === 'string' ? product.images[0] : product.images?.[0]?.imageUrl)}
                      alt={product.name || product.title}
                      className="w-full h-full object-contain"
                    />
                  </Link>

                  <div className="space-y-1 overflow-hidden">
                    <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wide">
                      {product.brand?.name}
                    </span>
                    <Link
                      to={`/product/${product.slug || product.id}`}
                      className="block font-bold text-slate-900 hover:text-blue-600 text-sm leading-snug line-clamp-2"
                    >
                      {product.name || product.title}
                    </Link>

                    {variant && (
                      <p className="text-xs text-slate-500 font-medium">
                        Config: <span className="text-slate-700">{variant.name || [variant.storage, variant.color, variant.size].filter(Boolean).join(' / ') || 'Standard'}</span>
                      </p>
                    )}

                    {isLowStock && (
                      <p className="text-[11px] font-semibold text-amber-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Only {product.stockQuantity} remaining in stock
                      </p>
                    )}
                  </div>
                </div>

                {/* Pricing, Quantity Controls & Remove */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:bg-white disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-600 hover:bg-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right">
                    <div className="text-base font-black text-slate-900">
                      {formatCurrency(item.totalPrice)}
                    </div>
                    {item.quantity > 1 && (
                      <div className="text-[11px] text-slate-400">
                        {formatCurrency(item.unitPrice)} each
                      </div>
                    )}
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.id, product.title)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Remove item"
                    aria-label={`Remove ${product.title} from cart`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Delivery Note */}
          <div className="p-4 rounded-2xl bg-cyan-50/70 border border-cyan-100 flex items-center gap-3 text-xs text-cyan-900">
            <Truck className="w-5 h-5 text-cyan-600 shrink-0" />
            <span>
              Orders over ₹1,999 qualify for <strong>Complimentary Express Air Dispatch</strong> with real-time tracking!
            </span>
          </div>
        </div>

        {/* Right Column: Order Summary & Checkout (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6 sticky top-28">
            <h2 className="font-black text-slate-900 text-lg">Order Summary</h2>

            {/* Price Calculations */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({cart.totalItems} items)</span>
                <span className="font-semibold text-slate-900">{formatCurrency(cart.subtotal)}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-slate-900">
                  {cart.shippingFee === 0 ? (
                    <span className="text-emerald-600 font-bold uppercase">FREE</span>
                  ) : (
                    formatCurrency(cart.shippingFee)
                  )}
                </span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>GST / Taxes</span>
                <span className="text-slate-500 font-medium">Included</span>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">Total Payable</span>
                <span className="text-2xl font-black text-slate-900">
                  {formatCurrency(cart.totalPayable)}
                </span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={() => navigate('/checkout')}
              className="w-full btn-primary py-3.5 text-sm font-bold shadow-lg"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            {/* Security Assurance */}
            <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Business UPI QR or Cash on Delivery (COD)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


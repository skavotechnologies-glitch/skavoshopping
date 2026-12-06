import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/useCartStore';
import { formatCurrency } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-white tracking-tight">
            Shopping <span className="text-yellow-400">Bag</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Review your tailored wardrobe pieces before proceeding to Razorpay or Cash on Delivery checkout.
          </p>
        </div>

        <Link
          to="/shop"
          className="text-xs font-bold text-yellow-400 hover:text-yellow-300 flex items-center gap-1 self-start sm:self-auto"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => {
            const product = item.product || {};
            const variant = item.variant;
            const isLowStock = product.stockQuantity && product.stockQuantity <= 5;

            return (
              <div
                key={item.id}
                className="bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-800 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition-all"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <Link
                    to={`/product/${product.slug || product.id}`}
                    className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl bg-zinc-950 overflow-hidden border border-zinc-800 flex items-center justify-center shrink-0 hover:border-yellow-400/50"
                  >
                    <img
                      src={product.primaryImage || product.thumbnail || (typeof product.images?.[0] === 'string' ? product.images[0] : product.images?.[0]?.imageUrl)}
                      alt={product.name || product.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </Link>

                  <div className="space-y-1 overflow-hidden">
                    <span className="text-[11px] font-bold text-yellow-400 uppercase tracking-wide">
                      {product.brand?.name || 'AURELIUS SARTORIAL'}
                    </span>
                    <Link
                      to={`/product/${product.slug || product.id}`}
                      className="block font-bold text-white hover:text-yellow-400 text-sm leading-snug line-clamp-2"
                    >
                      {product.name || product.title}
                    </Link>

                    {variant && (
                      <p className="text-xs text-zinc-400 font-medium">
                        Size / Fit: <span className="text-zinc-200">{variant.name || [variant.storage, variant.color, variant.size].filter(Boolean).join(' / ') || 'Standard'}</span>
                      </p>
                    )}

                    {isLowStock && (
                      <p className="text-[11px] font-semibold text-yellow-400 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Only {product.stockQuantity} remaining in stock
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-800">
                  <div className="flex items-center border border-zinc-700 rounded-xl bg-zinc-950 p-1">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-300 hover:bg-zinc-800 hover:text-yellow-400 disabled:opacity-30"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-300 hover:bg-zinc-800 hover:text-yellow-400"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <div className="text-base font-black text-yellow-400">
                      {formatCurrency(item.totalPrice)}
                    </div>
                    {item.quantity > 1 && (
                      <div className="text-[11px] text-zinc-400">
                        {formatCurrency(item.unitPrice)} each
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id, product.name || product.title)}
                    className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="p-4 rounded-2xl bg-yellow-400/10 border border-yellow-400/30 flex items-center gap-3 text-xs text-yellow-200">
            <Truck className="w-5 h-5 text-yellow-400 shrink-0" />
            <span>
              Orders over ₹1,999 qualify for <strong className="text-yellow-400">Complimentary Express Garment-Bag Dispatch</strong> with live tracking!
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 shadow-xl space-y-6 sticky top-28">
            <h2 className="font-black text-white text-lg font-serif">Order Summary</h2>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal ({cart.totalItems} items)</span>
                <span className="font-semibold text-white">{formatCurrency(cart.subtotal)}</span>
              </div>

              <div className="flex justify-between text-zinc-400">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-white">
                  {cart.shippingFee === 0 ? (
                    <span className="text-yellow-400 font-bold uppercase">FREE</span>
                  ) : (
                    formatCurrency(cart.shippingFee)
                  )}
                </span>
              </div>

              <div className="flex justify-between text-zinc-400">
                <span>GST / Taxes</span>
                <span className="text-zinc-400 font-medium">Included</span>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex justify-between items-baseline">
                <span className="text-sm font-bold text-white">Total Payable</span>
                <span className="text-2xl font-black text-yellow-400">
                  {formatCurrency(cart.totalPayable)}
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full btn-primary py-3.5 text-sm font-black shadow-lg"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-zinc-400 text-center">
              <ShieldCheck className="w-4 h-4 text-yellow-400" />
              <span>Razorpay Online Payment or Cash on Delivery (COD)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

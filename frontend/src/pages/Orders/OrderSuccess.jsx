import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderApi } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  CheckCircle2,
  Package,
  Truck,
  ArrowRight,
  ShieldCheck,
  Calendar,
  MapPin,
  ExternalLink,
  QrCode,
  Clock,
  Banknote,
} from 'lucide-react';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getOrderById(orderId)
      .then((data) => {
        setOrder(data);
      })
      .catch((e) => {
        return orderApi.trackOrder(orderId).then((tracking) => {
          if (tracking) {
            setOrder({
              id: orderId,
              orderNumber: tracking.orderNumber || orderId,
              orderStatus: tracking.status || 'PENDING',
              paymentStatus: tracking.paymentStatus || 'PENDING',
              paymentMethod: tracking.paymentMethod || 'UPI_QR',
              totalPayable: tracking.totalAmount || 0,
              createdAt: tracking.placedAt || new Date().toISOString(),
              shippingAddress: { fullName: 'Valued Customer', street: 'Express Delivery' },
              items: tracking.items || [],
            });
          }
        });
      })
      .catch((err) => {
        console.error('Failed to load order info', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [orderId]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center animate-pulse">
        <div className="w-16 h-16 bg-slate-200 rounded-full mx-auto mb-4" />
        <div className="h-6 w-48 bg-slate-200 mx-auto rounded-lg mb-2" />
        <div className="h-4 w-72 bg-slate-200 mx-auto rounded-lg" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Order Not Found</h2>
        <p className="text-xs text-slate-500">We could not load details for order {orderId}.</p>
        <Link to="/shop" className="btn-primary text-xs">Return to Shop</Link>
      </div>
    );
  }

  const isCod = order.paymentMethod === 'COD';
  const isRazorpay = order.paymentMethod === 'RAZORPAY';
  const isConfirmed = order.paymentStatus === 'CAPTURED' || order.orderStatus === 'CONFIRMED' || order.orderStatus === 'SHIPPED' || order.orderStatus === 'DELIVERED';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Top Banner */}
      <div className="bg-zinc-900 rounded-3xl p-8 border border-yellow-400/35 shadow-2xl text-center space-y-4">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto shadow-sm ${
          isCod || isConfirmed ? 'bg-yellow-400 text-black' : 'bg-zinc-800 text-yellow-400'
        }`}>
          {isCod ? (
            <Banknote className="w-9 h-9 stroke-[2.2]" />
          ) : isConfirmed ? (
            <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
          ) : (
            <Clock className="w-9 h-9 stroke-[2.2]" />
          )}
        </div>

        <div>
          <span className={`text-xs font-bold uppercase tracking-widest ${
            isCod || isConfirmed ? 'text-yellow-400' : 'text-amber-400'
          }`}>
            {isCod
              ? 'CASH ON DELIVERY ORDER CONFIRMED'
              : isConfirmed
              ? 'PAYMENT CONFIRMED & ORDER VERIFIED'
              : 'PAYMENT PROCESSING'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-white mt-1">
            {isCod ? 'Your Order is Confirmed!' : 'Thank you for your order!'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-2 max-w-md mx-auto">
            {isCod
              ? `Your items are queued for express dispatch. Please keep ${formatCurrency(order.totalPayable || order.totalAmount)} in cash ready for the delivery partner.`
              : isRazorpay && isConfirmed
              ? 'Your Razorpay online payment has been verified automatically. Our atelier team is preparing your bespoke garments for dispatch.'
              : 'We have received your order and payment reference. Our atelier team will verify the payment and dispatch your garments in protective suit packaging.'}
          </p>
        </div>

        {/* Order Meta Pill */}
        <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-zinc-950 border border-zinc-800 rounded-2xl px-5 py-3 text-xs">
          <div>
            <span className="text-zinc-500 block">Order Reference:</span>
            <span className="font-mono font-bold text-yellow-400">#{order.orderNumber || order.id}</span>
          </div>
          {order.transactionId && !isCod && (
            <>
              <span className="text-zinc-700 hidden sm:inline">|</span>
              <div>
                <span className="text-zinc-500 block">{isRazorpay ? 'Razorpay Payment ID:' : 'Reference:'}</span>
                <span className="font-mono font-bold text-emerald-400">{order.transactionId}</span>
              </div>
            </>
          )}
          <span className="text-zinc-700 hidden sm:inline">|</span>
          <div>
            <span className="text-zinc-500 block">Payment Method:</span>
            <span className="font-bold text-white">
              {isCod ? 'Cash on Delivery (COD)' : isRazorpay ? 'Razorpay Online Pay' : 'Business UPI QR'}
            </span>
          </div>
          <span className="text-zinc-700 hidden sm:inline">|</span>
          <div>
            <span className="text-zinc-500 block">Status:</span>
            <span className={`font-bold ${isCod || isConfirmed ? 'text-emerald-400' : 'text-yellow-400'}`}>
              {order.orderStatus || 'PENDING'}
            </span>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to={`/orders/${order.id}`}
            className="w-full sm:w-auto btn-primary py-3 px-6 text-xs font-black"
          >
            <Truck className="w-4 h-4" />
            <span>Track Order &amp; Delivery Status</span>
          </Link>
          <Link
            to="/shop"
            className="w-full sm:w-auto btn-secondary py-3 px-6 text-xs font-semibold"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Order Details Breakdown */}
      <div className="bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-800 shadow-lg space-y-6">
        <h2 className="font-bold text-white text-base">Purchased Products</h2>

        <div className="divide-y divide-zinc-800">
          {order.items?.map((item) => (
            <div key={item.id} className="py-4 flex items-center justify-between text-xs gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={item.product?.primaryImage || item.product?.thumbnail || (typeof item.product?.images?.[0] === 'string' ? item.product?.images[0] : item.product?.images?.[0]?.imageUrl) || item.productImageUrl}
                  alt={item.product?.title || item.product?.name || item.productName}
                  className="w-14 h-16 object-cover rounded-xl bg-zinc-950 border border-zinc-800 shrink-0"
                />
                <div>
                  <h4 className="font-bold text-white text-sm line-clamp-1">{item.product?.name || item.product?.title || item.productTitle || item.productName}</h4>
                  <span className="text-zinc-400">Qty: {item.quantity} • Unit: {formatCurrency(item.unitPrice)}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-bold text-yellow-400 text-sm">{formatCurrency(item.totalPrice)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Summary */}
        <div className="pt-4 border-t border-zinc-800 space-y-2 text-xs">
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span className="text-white">{formatCurrency(order.subtotal || order.totalPayable || order.totalAmount)}</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>Shipping</span>
            <span className="text-yellow-400 font-bold">{order.shippingFee === 0 || !order.shippingFee ? 'FREE' : formatCurrency(order.shippingFee)}</span>
          </div>
          <div className="pt-3 border-t border-zinc-800 flex justify-between items-baseline font-black text-white text-base">
            <span>{isCod ? 'Cash Due at Doorstep' : 'Total Amount'}</span>
            <span className="text-yellow-400">{formatCurrency(order.totalPayable ?? order.totalAmount)}</span>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="pt-4 border-t border-zinc-800 text-xs text-zinc-400 space-y-1">
          <h4 className="font-bold text-yellow-400 uppercase tracking-wider mb-2">Shipping Destination</h4>
          <p className="font-semibold text-white">{order.customerInfo?.fullName || order.customerName || order.shippingAddress?.fullName}</p>
          <p>{order.shippingAddress?.streetAddress || order.shippingAddress?.street}, {order.shippingAddress?.city}</p>
          <p>{order.shippingAddress?.state} - {order.shippingAddress?.postalCode}, {order.shippingAddress?.country || 'India'}</p>
          <p className="text-zinc-500">Mobile: {order.customerInfo?.phone || order.customerPhone || order.shippingAddress?.phone}</p>
        </div>
      </div>
    </div>
  );
}

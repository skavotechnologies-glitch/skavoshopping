import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderApi } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  ArrowLeft,
  Truck,
  Package,
  CheckCircle2,
  Clock,
  Printer,
  ShieldCheck,
  CreditCard,
  QrCode,
  Banknote,
  MapPin,
  ExternalLink,
} from 'lucide-react';

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getOrderById(orderId)
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  }, [orderId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-20 text-center animate-pulse">Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Order Not Found</h2>
        <Link to="/orders" className="btn-primary text-xs">Return to Orders</Link>
      </div>
    );
  }

  const isCod = order.paymentMethod === 'COD';
  const isRazorpay = order.paymentMethod === 'RAZORPAY';
  const isPaymentConfirmed = order.paymentStatus === 'CAPTURED' || order.orderStatus === 'CONFIRMED' || order.orderStatus === 'PROCESSING' || order.orderStatus === 'PACKED' || order.orderStatus === 'SHIPPED' || order.orderStatus === 'DELIVERED';
  const isShipped = order.orderStatus === 'SHIPPED' || order.orderStatus === 'OUT_FOR_DELIVERY' || order.orderStatus === 'DELIVERED';
  const isDelivered = order.orderStatus === 'DELIVERED';

  const steps = isCod
    ? [
        {
          title: 'Order Placed & Confirmed (Cash on Delivery)',
          desc: `Cash on Delivery selected. Amount payable: ${formatCurrency(order.totalPayable || order.totalAmount)}`,
          completed: true,
          time: formatDate(order.createdAt, true),
        },
        {
          title: 'Atelier Preparation',
          desc: 'Garments inspected, pressed, and packaged in suit carriers',
          completed: true,
          time: 'Confirmed',
        },
        {
          title: 'Dispatched & In Transit',
          desc: isShipped ? `Carrier: ${order.carrier || 'Aurelius Express'} (AWB: ${order.trackingNumber || 'Assigned'})` : 'Awaiting carrier handover',
          completed: isShipped,
          time: isShipped ? 'In Transit' : 'Scheduled',
        },
        {
          title: 'Delivered & Cash Collected',
          desc: isDelivered ? 'Delivered successfully and cash collected by courier partner' : 'Courier executive will collect cash upon doorstep handover',
          completed: isDelivered,
          time: isDelivered ? 'Delivered' : 'Pending Delivery',
        },
      ]
    : isRazorpay
    ? [
        {
          title: 'Order Placed via Razorpay Gateway',
          desc: order.transactionId ? `Razorpay Payment ID: ${order.transactionId}` : 'Initiated via Razorpay Online Checkout',
          completed: true,
          time: formatDate(order.createdAt, true),
        },
        {
          title: 'Online Payment Captured & Verified',
          desc: isPaymentConfirmed ? 'Payment verified securely by Razorpay gateway' : 'Awaiting Razorpay payment completion',
          completed: isPaymentConfirmed,
          time: isPaymentConfirmed ? 'Captured' : 'Pending',
        },
        {
          title: 'Dispatched & In Transit',
          desc: isShipped ? `Carrier: ${order.carrier || 'Aurelius Express'} (AWB: ${order.trackingNumber || 'Assigned'})` : 'Atelier is preparing your garments for dispatch',
          completed: isShipped,
          time: isShipped ? 'In Transit' : 'Scheduled',
        },
        {
          title: 'Delivered',
          desc: isDelivered ? 'Delivered successfully to destination' : 'Delivery expected upon arrival in your area',
          completed: isDelivered,
          time: isDelivered ? 'Delivered' : 'Upcoming',
        },
      ]
    : [
        {
          title: 'Order Placed & Payment Proof Submitted',
          desc: order.transactionId ? `Submitted UTR: ${order.transactionId}` : 'Payment receipt shared with admin',
          completed: true,
          time: formatDate(order.createdAt, true),
        },
        {
          title: 'Payment Verification by Admin',
          desc: isPaymentConfirmed ? 'Payment verified and approved by admin' : 'Admin is reviewing your submitted UTR reference',
          completed: isPaymentConfirmed,
          time: isPaymentConfirmed ? 'Confirmed' : 'Pending Review',
        },
        {
          title: 'Dispatched & In Transit',
          desc: isShipped ? `Carrier: ${order.carrier || 'TECHNOVA Express'} (AWB: ${order.trackingNumber || 'Assigned'})` : 'Awaiting dispatch after payment confirmation',
          completed: isShipped,
          time: isShipped ? 'In Transit' : 'Scheduled',
        },
        {
          title: 'Delivered',
          desc: isDelivered ? 'Delivered successfully to destination' : 'Delivery expected upon arrival in your area',
          completed: isDelivered,
          time: isDelivered ? 'Delivered' : 'Upcoming',
        },
      ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <Link
            to="/orders"
            className="p-2 rounded-xl text-zinc-400 hover:text-yellow-400 hover:bg-zinc-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-serif font-black text-white">
                Order <span className="text-yellow-400">#{order.orderNumber || order.id}</span>
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                isDelivered ? 'bg-emerald-500/20 text-emerald-400' : isShipped ? 'bg-cyan-500/20 text-cyan-400' : isPaymentConfirmed ? 'bg-yellow-400 text-black' : 'bg-zinc-800 text-yellow-400'
              }`}>
                {order.orderStatus || 'PENDING'}
              </span>
            </div>
            <p className="text-xs text-zinc-400">Placed on {formatDate(order.createdAt, true)}</p>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-700 bg-zinc-900 text-xs font-semibold text-yellow-400 hover:bg-zinc-800 self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" />
          <span>Print Tax Invoice</span>
        </button>
      </div>

      {/* Live Order Lifecycle & Delivery Timeline */}
      <div className="bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-800 shadow-lg space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-400 text-black flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-white text-base">Order Fulfillment &amp; Delivery Status</h2>
              <p className="text-xs text-zinc-400">
                Carrier: {order.carrier || 'AURELIUS Express'} • Tracking: <strong className="text-yellow-400 font-mono">{order.trackingNumber || 'Pending dispatch'}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Timeline Steps */}
        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-800">
          {steps.map((step, idx) => (
            <div key={idx} className="relative flex items-start gap-4">
              <div
                className={`absolute -left-6 sm:-left-8 mt-1 w-6 h-6 rounded-full flex items-center justify-center ${
                  step.completed ? 'bg-yellow-400 text-black ring-4 ring-yellow-400/20' : 'bg-zinc-800 text-zinc-500'
                }`}
              >
                {step.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              </div>

              <div>
                <p className={`text-xs font-bold ${step.completed ? 'text-white' : 'text-zinc-500'}`}>
                  {step.title}
                </p>
                <p className="text-[11px] text-zinc-400 leading-tight mt-0.5">{step.desc}</p>
                <span className="text-[10px] text-yellow-400/80 font-mono mt-1 block">{step.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Items & Invoice Breakdown */}
      <div className="bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-800 shadow-lg space-y-6">
        <h3 className="font-bold text-white text-base">Purchased Products</h3>

        <div className="divide-y divide-zinc-800">
          {order.items?.map((it) => (
            <div key={it.id} className="py-4 flex items-center justify-between text-xs gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={it.product?.primaryImage || it.product?.thumbnail || (typeof it.product?.images?.[0] === 'string' ? it.product?.images[0] : it.product?.images?.[0]?.imageUrl) || it.productImageUrl}
                  alt=""
                  className="w-14 h-16 object-cover rounded-xl bg-zinc-950 border border-zinc-800 shrink-0"
                />
                <div>
                  <h4 className="font-bold text-white text-sm line-clamp-1">{it.product?.name || it.product?.title || it.productName}</h4>
                  <p className="text-zinc-400">Unit Price: {formatCurrency(it.unitPrice)} • Qty: {it.quantity}</p>
                </div>
              </div>
              <span className="font-bold text-yellow-400 text-sm">{formatCurrency(it.totalPrice)}</span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="pt-4 border-t border-zinc-800 space-y-2 text-xs">
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span className="text-white">{formatCurrency(order.subtotal || order.totalPayable || order.totalAmount)}</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>Express Shipping</span>
            <span className="text-yellow-400 font-bold">{order.shippingFee === 0 || !order.shippingFee ? 'FREE' : formatCurrency(order.shippingFee)}</span>
          </div>
          <div className="pt-3 border-t border-zinc-800 flex justify-between font-black text-white text-base">
            <span>{isCod ? 'Cash Due upon Delivery' : 'Total Payable'}</span>
            <span className="text-yellow-400">{formatCurrency(order.totalPayable ?? order.totalAmount)}</span>
          </div>
        </div>

        {/* Addresses & Payment Meta Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-800 text-xs">
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1">
            <span className="font-bold text-yellow-400 uppercase tracking-wider block mb-1">
              Delivery Destination
            </span>
            <p className="font-semibold text-white">{order.customerInfo?.fullName || order.customerName || order.shippingAddress?.fullName}</p>
            <p className="text-zinc-400">{order.shippingAddress?.streetAddress || order.shippingAddress?.street}</p>
            <p className="text-zinc-400">{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}</p>
            <p className="text-zinc-500">Mobile: {order.customerInfo?.phone || order.customerPhone || order.shippingAddress?.phone}</p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1">
            <span className="font-bold text-yellow-400 uppercase tracking-wider block mb-1">
              Payment Information
            </span>
            <div className="flex items-center gap-1.5 text-white font-bold">
              {isCod ? (
                <Banknote className="w-4 h-4 text-yellow-400" />
              ) : isRazorpay ? (
                <CreditCard className="w-4 h-4 text-yellow-400" />
              ) : (
                <QrCode className="w-4 h-4 text-yellow-400" />
              )}
              <span>
                {isCod
                  ? 'Cash on Delivery (Pay at Doorstep)'
                  : isRazorpay
                  ? 'Razorpay Online Payment'
                  : 'Business UPI QR Payment'}
              </span>
            </div>
            {order.transactionId && !isCod && (
              <p className="text-zinc-400 font-mono text-[11px]">
                {isRazorpay ? 'Payment ID:' : 'Submitted UTR:'}{' '}
                <strong className="text-yellow-400">{order.transactionId}</strong>
              </p>
            )}
            <p className="text-zinc-400">
              Payment Status:{' '}
              <strong className={order.paymentStatus === 'CAPTURED' ? 'text-emerald-400' : 'text-yellow-400'}>
                {order.paymentStatus === 'CAPTURED'
                  ? 'Paid / Confirmed'
                  : isCod
                  ? 'Cash to be collected upon delivery'
                  : isRazorpay
                  ? 'Pending Gateway Confirmation'
                  : 'Awaiting Admin Verification'}
              </strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

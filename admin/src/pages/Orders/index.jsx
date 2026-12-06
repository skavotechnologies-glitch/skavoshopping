import React, { useState, useEffect } from 'react';
import { adminOrderApi } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { adminToast } from '../../store/useAdminToastStore';
import {
  Search,
  Eye,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  AlertCircle,
  Printer,
  X,
  CreditCard,
  QrCode,
  Copy,
  ExternalLink,
  ShieldCheck,
  Package,
  Banknote,
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending Payment / Processing' },
  { value: 'CONFIRMED', label: 'Payment Confirmed' },
  { value: 'PROCESSING', label: 'Processing in Warehouse' },
  { value: 'PACKED', label: 'Packed & Ready' },
  { value: 'SHIPPED', label: 'Shipped (In Transit)' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { value: 'DELIVERED', label: 'Delivered to Customer' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Detail Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('TECHNOVA Express');
  const [nextDeliveryStatus, setNextDeliveryStatus] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [proofPreviewUrl, setProofPreviewUrl] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (selectedOrder) {
      setTrackingNumber(selectedOrder.trackingNumber || '');
      setCarrier(selectedOrder.carrier || 'TECHNOVA Express');
      setNextDeliveryStatus(selectedOrder.orderStatus || 'CONFIRMED');
    }
  }, [selectedOrder]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await adminOrderApi.getOrders();
      const list = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
      setOrders(list);
    } catch (e) {
      adminToast.error('Failed to load store orders');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPayment = async (orderId) => {
    setActionLoading(true);
    try {
      const updated = await adminOrderApi.confirmPayment(orderId);
      const res = updated?.data || updated;
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...res, paymentStatus: 'CAPTURED', orderStatus: res.orderStatus || 'CONFIRMED' } : o)));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, ...res, paymentStatus: 'CAPTURED', orderStatus: res.orderStatus || 'CONFIRMED' }));
      }
      adminToast.success(`Payment confirmed for Order #${orderId}`);
    } catch (err) {
      adminToast.error(err.message || 'Failed to confirm payment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateDeliveryStatus = async () => {
    if (!selectedOrder) return;
    setActionLoading(true);
    try {
      const payload = {
        status: nextDeliveryStatus,
        trackingNumber: trackingNumber.trim() || undefined,
        carrier: carrier.trim() || 'TECHNOVA Express',
        comment: `Order updated to ${nextDeliveryStatus} via admin operations`,
      };
      const updated = await adminOrderApi.updateStatus(selectedOrder.id, payload);
      const res = updated?.data || updated;
      setOrders((prev) => prev.map((o) => (o.id === selectedOrder.id ? { ...o, ...res, orderStatus: nextDeliveryStatus } : o)));
      setSelectedOrder((prev) => ({ ...prev, ...res, orderStatus: nextDeliveryStatus, trackingNumber: payload.trackingNumber, carrier: payload.carrier }));
      adminToast.success(`Order #${selectedOrder.id} status updated to ${nextDeliveryStatus}`);
    } catch (err) {
      adminToast.error(err.message || 'Failed to update order status');
    } finally {
      setActionLoading(false);
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    adminToast.info(`${label} copied to clipboard`);
  };

  const getStatusPill = (status) => {
    const styles = {
      PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
      CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
      PROCESSING: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      PACKED: 'bg-purple-50 text-purple-700 border-purple-200',
      SHIPPED: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      OUT_FOR_DELIVERY: 'bg-teal-50 text-teal-700 border-teal-200',
      DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${styles[status] || 'bg-slate-100 text-slate-700'}`}>
        {status}
      </span>
    );
  };

  const filteredOrders = (Array.isArray(orders) ? orders : []).filter((o) => {
    const orderRef = String(o.orderNumber || o.id || '');
    const utr = String(o.transactionId || '');
    const custName = String(o.customerName || o.guestName || o.customerInfo?.fullName || o.shippingAddress?.fullName || '');
    const custEmail = String(o.customerEmail || o.guestEmail || o.customerInfo?.email || '');
    const matchesSearch =
      !searchQuery ||
      orderRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
      utr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      custName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      custEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const orderStat = o.orderStatus || o.status;
    const matchesStatus = statusFilter === 'ALL' || orderStat === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Order Fulfillment & Payment Verification
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review customer UPI QR payment proofs (UTR/screenshots), confirm payments, and update delivery status.
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="admin-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search Order ID, UTR #, customer, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-9"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select-field text-xs py-2 w-full sm:w-48"
        >
          <option value="ALL">All Order Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="admin-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-4">Order Reference</th>
                <th className="p-4">Customer Details</th>
                <th className="p-4">Date</th>
                <th className="p-4">Payment & UTR Proof</th>
                <th className="p-4">Delivery Status</th>
                <th className="p-4">Amount</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">Loading orders...</td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">No orders match your filter criteria.</td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const isPaid = order.paymentStatus === 'CAPTURED' || order.paymentStatus === 'PAID';
                  const hasUtr = !!order.transactionId;
                  const hasProof = !!order.paymentProof;

                  return (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-mono font-bold text-blue-600">
                        #{order.orderNumber || order.id}
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-slate-900 block">
                          {order.customerName || order.guestName || order.customerInfo?.fullName || order.shippingAddress?.fullName || 'Valued Customer'}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {order.customerEmail || order.guestEmail || order.customerInfo?.email || 'N/A'}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600">{formatDate(order.createdAt, true)}</td>
                      <td className="p-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            {order.paymentMethod === 'COD' ? (
                              <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                            ) : order.paymentMethod === 'RAZORPAY' ? (
                              <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
                            ) : (
                              <QrCode className="w-3.5 h-3.5 text-blue-600" />
                            )}
                            <span className="font-semibold text-slate-800 text-[11px]">
                              {order.paymentMethod === 'COD'
                                ? 'Cash on Delivery'
                                : order.paymentMethod === 'RAZORPAY'
                                ? 'Razorpay Online'
                                : 'Business UPI QR'}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                isPaid
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : order.paymentMethod === 'COD'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {isPaid
                                ? 'PAID'
                                : order.paymentMethod === 'COD'
                                ? 'PAY ON DELIVERY'
                                : 'AWAITING APPROVAL'}
                            </span>
                          </div>
                          {order.paymentMethod !== 'COD' && hasUtr && (
                            <div className="font-mono text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded inline-block">
                              UTR: {order.transactionId}
                            </div>
                          )}
                          {order.paymentMethod !== 'COD' && hasProof && (
                            <span className="text-[10px] text-blue-600 font-semibold block">
                              • Screenshot attached
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">{getStatusPill(order.orderStatus || order.status)}</td>
                      <td className="p-4 font-bold text-slate-900">{formatCurrency(order.totalAmount || order.totalPayable)}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-600" />
                          <span>Review & Deliver</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ORDER DETAIL, PAYMENT CONFIRMATION & DELIVERY MANAGEMENT MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-3xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-6 text-xs max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <span>Order Review:</span>
                  <span className="font-mono text-blue-600">#{selectedOrder.orderNumber || selectedOrder.id}</span>
                </h3>
                <p className="text-[11px] text-slate-400">Placed on {formatDate(selectedOrder.createdAt, true)}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 1. PAYMENT VERIFICATION CARD (COD vs UPI QR) */}
            {selectedOrder.paymentMethod === 'COD' ? (
              <div className="p-5 bg-gradient-to-br from-emerald-50/70 to-slate-50 rounded-2xl border border-emerald-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                      <Banknote className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">Cash on Delivery (COD)</h4>
                      <p className="text-[10px] text-slate-500">
                        Collect in cash upon delivery • Amount: <strong className="text-emerald-700 font-mono">{formatCurrency(selectedOrder.totalAmount || selectedOrder.totalPayable)}</strong>
                      </p>
                    </div>
                  </div>
                  <div>
                    {selectedOrder.paymentStatus === 'CAPTURED' || selectedOrder.paymentStatus === 'PAID' ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-xs">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Cash Collected & Confirmed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-xs">
                        <Clock className="w-3.5 h-3.5" />
                        Due on Delivery
                      </span>
                    )}
                  </div>
                </div>

                <div className="bg-white p-3.5 rounded-xl border border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold text-slate-800 block">
                      Doorstep Cash Collection: {formatCurrency(selectedOrder.totalAmount || selectedOrder.totalPayable)}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Courier will collect cash upon parcel handover. Mark as collected once driver deposits funds.
                    </span>
                  </div>

                  {!(selectedOrder.paymentStatus === 'CAPTURED' || selectedOrder.paymentStatus === 'PAID') && (
                    <button
                      disabled={actionLoading}
                      onClick={() => handleConfirmPayment(selectedOrder.id)}
                      className="btn-primary bg-emerald-600 hover:bg-emerald-700 py-2 px-4 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap self-start sm:self-auto"
                    >
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      <span>Mark Cash as Collected</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-5 bg-gradient-to-br from-blue-50/70 to-slate-50 rounded-2xl border border-blue-200/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm">
                      {selectedOrder.paymentMethod === 'RAZORPAY' ? (
                        <CreditCard className="w-4 h-4" />
                      ) : (
                        <QrCode className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">
                        {selectedOrder.paymentMethod === 'RAZORPAY'
                          ? 'Razorpay Online Payment Gateway'
                          : 'Customer Business QR Payment Proof'}
                      </h4>
                      <p className="text-[10px] text-slate-500">
                        {selectedOrder.paymentMethod === 'RAZORPAY'
                          ? 'Gateway: Razorpay Checkout'
                          : <>Paid to <strong className="text-slate-700">aurelius@upi</strong></>}
                        {' '}• Amount: <strong className="text-blue-700 font-mono">{formatCurrency(selectedOrder.totalAmount || selectedOrder.totalPayable)}</strong>
                      </p>
                    </div>
                  </div>
                  <div>
                    {selectedOrder.paymentStatus === 'CAPTURED' || selectedOrder.paymentStatus === 'PAID' ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-xs">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Payment Verified & Confirmed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-xs">
                        <Clock className="w-3.5 h-3.5" />
                        Awaiting Admin Confirmation
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Submitted 12-Digit UTR / Ref No:</span>
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-slate-800">
                        {selectedOrder.transactionId || 'Not provided'}
                      </span>
                      {selectedOrder.transactionId && (
                        <button
                          onClick={() => copyToClipboard(selectedOrder.transactionId, 'UTR')}
                          className="p-1 hover:bg-slate-100 rounded text-slate-500"
                          title="Copy UTR"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Payment Screenshot / Receipt:</span>
                    {selectedOrder.paymentProof ? (
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-blue-600 truncate max-w-[140px]">
                          Attached Proof
                        </span>
                        <button
                          onClick={() => setProofPreviewUrl(selectedOrder.paymentProof)}
                          className="inline-flex items-center gap-1 text-xs text-blue-600 font-bold hover:underline"
                        >
                          <Eye className="w-3 h-3" />
                          View Proof
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic text-xs">No screenshot uploaded (UTR verified via bank)</span>
                    )}
                  </div>
                </div>

                {/* Action to confirm payment */}
                {!(selectedOrder.paymentStatus === 'CAPTURED' || selectedOrder.paymentStatus === 'PAID') && (
                  <div className="pt-2 flex items-center justify-between bg-white p-3 rounded-xl border border-amber-200">
                    <span className="text-xs text-slate-700">
                      Verify UTR in your business bank statement before approving.
                    </span>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleConfirmPayment(selectedOrder.id)}
                      className="btn-primary py-2 px-4 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      <span>Confirm Payment Now</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 2. DELIVERY STATUS MANAGEMENT */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-slate-700" />
                  <h4 className="font-bold text-slate-900 text-xs">Manage Delivery & Shipping Status</h4>
                </div>
                <div>{getStatusPill(selectedOrder.orderStatus)}</div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Delivery Status
                  </label>
                  <select
                    value={nextDeliveryStatus}
                    onChange={(e) => setNextDeliveryStatus(e.target.value)}
                    className="select-field text-xs py-2 w-full"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Tracking / AWB Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TN-EXP-90821"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="input-field text-xs py-2"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Carrier Partner
                  </label>
                  <input
                    type="text"
                    placeholder="TECHNOVA Express / BlueDart"
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    className="input-field text-xs py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  disabled={actionLoading}
                  onClick={handleUpdateDeliveryStatus}
                  className="btn-primary py-2 px-4 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Update Delivery Status</span>
                </button>
              </div>
            </div>

            {/* Customer & Shipping Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-slate-200 space-y-1">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[10px] mb-1">Customer Info</h4>
                <p className="font-semibold text-slate-800">
                  {selectedOrder.customerName || selectedOrder.guestName || selectedOrder.customerInfo?.fullName || selectedOrder.shippingAddress?.fullName}
                </p>
                <p className="text-slate-600">{selectedOrder.customerEmail || selectedOrder.guestEmail || selectedOrder.customerInfo?.email}</p>
                <p className="text-slate-600">Phone: {selectedOrder.customerPhone || selectedOrder.customerInfo?.phone || selectedOrder.shippingAddress?.phone || 'N/A'}</p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 space-y-1">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[10px] mb-1">Delivery Address</h4>
                <p className="text-slate-700 font-medium">{selectedOrder.shippingAddress?.street || selectedOrder.shippingAddress?.addressLine1}</p>
                <p className="text-slate-600">
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.postalCode || selectedOrder.shippingAddress?.zipCode}
                </p>
                <p className="text-slate-500">{selectedOrder.shippingAddress?.country || 'India'}</p>
              </div>
            </div>

            {/* Items Breakdown */}
            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">Purchased Products</h4>
              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden">
                {selectedOrder.items?.map((it) => (
                  <div key={it.id || it.productId} className="p-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      {it.product?.thumbnail || it.imageUrl ? (
                        <img
                          src={it.product?.thumbnail || it.imageUrl}
                          alt=""
                          className="w-10 h-10 object-contain rounded-lg bg-slate-50 p-1"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                          <Package className="w-5 h-5 text-slate-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-slate-800">{it.product?.title || it.productTitle || it.title}</p>
                        <span className="text-[11px] text-slate-400">
                          Qty: {it.quantity} • Unit: {formatCurrency(it.unitPrice || it.price)}
                        </span>
                      </div>
                    </div>
                    <span className="font-bold text-slate-900">{formatCurrency(it.totalPrice || (it.quantity * (it.unitPrice || it.price)))}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="space-y-1.5 pt-3 border-t border-slate-100">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span>{formatCurrency(selectedOrder.subtotal || selectedOrder.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping:</span>
                <span>{selectedOrder.shippingFee === 0 || !selectedOrder.shippingFee ? 'FREE' : formatCurrency(selectedOrder.shippingFee)}</span>
              </div>
              <div className="flex justify-between font-black text-slate-900 text-sm pt-2 border-t border-slate-200">
                <span>Total Amount:</span>
                <span className="text-blue-600">{formatCurrency(selectedOrder.totalPayable || selectedOrder.totalAmount)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <button
                onClick={() => window.print()}
                className="btn-secondary py-2 px-3 text-xs inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>

              <button
                onClick={() => setSelectedOrder(null)}
                className="btn-primary py-2 px-6 text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Proof Preview Modal */}
      {proofPreviewUrl && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative max-w-lg w-full bg-white rounded-2xl p-4 shadow-2xl space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="font-bold text-sm text-slate-900">Payment Proof Screenshot</h4>
              <button
                onClick={() => setProofPreviewUrl(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto flex items-center justify-center bg-slate-50 rounded-xl p-2">
              <img
                src={proofPreviewUrl}
                alt="Payment proof screenshot"
                className="max-h-[60vh] object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

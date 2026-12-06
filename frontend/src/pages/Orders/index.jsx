import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import {
  Package,
  Truck,
  ArrowRight,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderApi
      .getOrders()
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.content)
          ? data.content
          : Array.isArray(data?.data)
          ? data.data
          : [];
        setOrders(list);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setOrders([]);
        setLoading(false);
      });
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            Confirmed & Packaging
          </span>
        );
      case 'SHIPPED':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            In Transit (Air Express)
          </span>
        );
      case 'DELIVERED':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Delivered
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-44 bg-slate-100 rounded-3xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          icon={Package}
          title="No Orders Found"
          description="You haven't placed any atelier purchases yet. Explore our bespoke collections and experience white-glove garment delivery."
          actionText="Browse Menswear"
          actionLink="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-black text-zinc-950 tracking-tight">
          My Order <span className="text-yellow-600">History</span>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-600 mt-1">
          Review bespoke menswear orders, tax invoices, and live courier shipment status.
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-3xl p-6 border border-yellow-200 shadow-sm hover:border-zinc-950 transition-all space-y-4"
          >
            {/* Top Bar of Card */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-yellow-100 text-xs">
              <div className="flex items-center gap-4 flex-wrap">
                <div>
                  <span className="text-zinc-500 block font-medium">Order Reference:</span>
                  <span className="font-mono font-bold text-zinc-950 text-sm">#{order.orderNumber || order.id}</span>
                </div>
                <div className="hidden sm:block text-yellow-300">|</div>
                <div>
                  <span className="text-zinc-500 block font-medium">Order Date:</span>
                  <span className="font-semibold text-zinc-800">{formatDate(order.createdAt)}</span>
                </div>
                <div className="hidden sm:block text-yellow-300">|</div>
                <div>
                  <span className="text-zinc-500 block font-medium">Total Paid:</span>
                  <span className="font-bold text-zinc-950 text-sm">{formatCurrency(order.totalAmount || order.totalPayable)}</span>
                </div>
              </div>

              <div>{getStatusBadge(order.orderStatus || order.status)}</div>
            </div>

            {/* Items Preview */}
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3 overflow-x-auto py-1">
                {order.items?.map((it, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 shrink-0 bg-yellow-50/70 p-2 rounded-2xl border border-yellow-200">
                    <img
                      src={it.product?.primaryImage || it.product?.thumbnail || (typeof it.product?.images?.[0] === 'string' ? it.product?.images[0] : it.product?.images?.[0]?.imageUrl) || it.productImageUrl}
                      alt={it.product?.name || it.product?.title || it.productName}
                      className="w-12 h-12 object-cover rounded-xl"
                    />
                    <div className="text-xs max-w-[160px]">
                      <p className="font-bold text-zinc-950 truncate">{it.product?.name || it.product?.title || it.productName}</p>
                      <span className="text-zinc-500">Qty: {it.quantity}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                <Link
                  to={`/orders/${order.id}`}
                  className="btn-secondary py-2.5 px-4 text-xs font-semibold"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>View Details</span>
                </Link>

                <Link
                  to={`/orders/${order.id}`}
                  className="btn-primary py-2.5 px-4 text-xs font-bold"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Track Parcel</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


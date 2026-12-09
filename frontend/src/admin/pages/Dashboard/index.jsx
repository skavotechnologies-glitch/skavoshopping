import React, { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { adminDashboardApi } from '../../services/api';
import KPICard from '../../components/common/KPICard';
import RevenueAreaChart from '../../components/charts/RevenueAreaChart';
import OrdersBarChart from '../../components/charts/OrdersBarChart';
import CategoryPieChart from '../../components/charts/CategoryPieChart';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

export default function DashboardPage() {
  const { dateRange } = useOutletContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    adminDashboardApi
      .getOverview({ range: dateRange })
      .then((res) => {
        if (!isMounted) return;
        setData(res);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [dateRange]);

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200/70 rounded-2xl" />
          ))}
        </div>
        <div className="h-80 bg-slate-200/70 rounded-2xl" />
      </div>
    );
  }

  const kpis = data.kpis || {
    totalRevenue: data.totalRevenue ?? 0,
    totalOrders: data.totalOrders ?? 0,
    totalCustomers: data.totalCustomers ?? 0,
    totalProducts: data.totalProducts ?? 0,
    pendingOrders: data.pendingOrders ?? 0,
    completedOrders: data.completedOrders ?? 0,
    cancelledOrders: data.cancelledOrders ?? 0,
    lowStockProducts: data.lowStockProducts ?? 0,
  };

  const revenueByDay = data.revenueByDay || data.dailyRevenue || [];
  const categoryRevenue = data.categoryRevenue || [];
  const recentOrders = data.recentOrders || [];
  const lowStockAlerts = data.lowStockAlerts || [];
  const topSellingProducts = data.topSellingProducts || [];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Executive Retail Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time business performance, revenue telemetry, and order fulfillment status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/admin/products?action=new" className="btn-primary text-xs py-2 px-3.5">
            <span>+ Add New Gadget</span>
          </Link>
        </div>
      </div>

      {/* 8 Live KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Net Revenue"
          value={formatCurrency(kpis.totalRevenue)}
          icon={DollarSign}
          color="blue"
          trend={{ value: '+14.8%', isUp: true }}
        />
        <KPICard
          title="Gross Orders"
          value={kpis.totalOrders}
          icon={ShoppingCart}
          color="cyan"
          trend={{ value: '+8.2%', isUp: true }}
        />
        <KPICard
          title="Active Customers"
          value={kpis.totalCustomers}
          icon={Users}
          color="purple"
          trend={{ value: '+22.4%', isUp: true }}
        />
        <KPICard
          title="Catalog Hardware"
          value={kpis.totalProducts}
          icon={Package}
          color="emerald"
          subtitle="SKUs active in store"
        />

        <KPICard
          title="Pending Fulfillment"
          value={kpis.pendingOrders}
          icon={Clock}
          color="amber"
          subtitle="Awaiting packaging"
        />
        <KPICard
          title="Completed Deliveries"
          value={kpis.completedOrders}
          icon={CheckCircle2}
          color="emerald"
          subtitle="Delivered successfully"
        />
        <KPICard
          title="Cancelled Orders"
          value={kpis.cancelledOrders}
          icon={XCircle}
          color="rose"
          subtitle="Refunded / Voided"
        />
        <KPICard
          title="Low Stock Warning"
          value={kpis.lowStockProducts}
          icon={AlertTriangle}
          color="amber"
          subtitle="Stock ≤ 5 units"
        />
      </div>

      {/* Charts Row: Revenue Area Chart (8 Cols) & Category Distribution (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 admin-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Revenue Trajectory</h2>
              <p className="text-[11px] text-slate-400">Daily gross electronic revenue breakdown</p>
            </div>
            <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
              Live Spring Boot Feed
            </span>
          </div>
          <RevenueAreaChart data={revenueByDay} height={280} />
        </div>

        <div className="lg:col-span-4 admin-card space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="font-bold text-slate-900 text-sm">Revenue by Hardware Tier</h2>
            <p className="text-[11px] text-slate-400">Category sales contribution</p>
          </div>
          <CategoryPieChart data={categoryRevenue} height={280} />
        </div>
      </div>

      {/* Widgets Grid: Recent Orders (7 Cols) & Low Stock Alerts + Top Products (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders Table */}
        <div className="lg:col-span-7 admin-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Recent Store Orders</h2>
              <p className="text-[11px] text-slate-400">Incoming online & COD purchases</p>
            </div>
            <Link to="/admin/orders" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px]">
                  <th className="py-2">Order</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 font-mono font-bold text-blue-600">
                      <Link to={`/admin/orders/${o.id}`}>#{o.orderNumber || o.id}</Link>
                    </td>
                    <td className="py-2.5 font-medium text-slate-800">
                      {o.customerName || o.guestName || o.customerInfo?.fullName || o.shippingAddress?.fullName || 'Valued Customer'}
                    </td>
                    <td className="py-2.5 font-bold text-slate-900">
                      {formatCurrency(o.totalAmount || o.totalPayable)}
                    </td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                        {o.orderStatus || o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts & Quick Restock */}
        <div className="lg:col-span-5 admin-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Critical Inventory Alerts</h2>
              <p className="text-[11px] text-slate-400">Products requiring restock PO</p>
            </div>
            <Link to="/admin/inventory" className="text-xs font-bold text-blue-600 hover:underline">
              Inventory Console
            </Link>
          </div>

          <div className="space-y-3">
            {lowStockAlerts.map((prod) => (
              <div
                key={prod.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <img
                    src={prod.primaryImage || prod.thumbnail || (typeof prod.images?.[0] === 'string' ? prod.images[0] : prod.images?.[0]?.imageUrl)}
                    alt=""
                    className="w-9 h-9 object-contain rounded-lg bg-white p-1 shrink-0"
                  />
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-800 truncate">{prod.name || prod.title}</p>
                    <span className="font-mono text-[10px] text-slate-400">SKU: {prod.sku}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-rose-600 font-black text-xs block">
                    {prod.stockQuantity} Left
                  </span>
                  <Link
                    to={`/admin/inventory?adjust=${prod.id}`}
                    className="text-[10px] font-bold text-blue-600 hover:underline"
                  >
                    Adjust +
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


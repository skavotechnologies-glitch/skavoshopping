import React, { useState, useEffect } from 'react';
import { adminAnalyticsApi } from '../../services/api';
import { formatCurrency, exportToCSV } from '../../utils/formatters';
import { adminToast } from '../../store/useAdminToastStore';
import RevenueAreaChart from '../../components/charts/RevenueAreaChart';
import CategoryPieChart from '../../components/charts/CategoryPieChart';
import {
  BarChart3,
  Download,
  Calendar,
  DollarSign,
  CreditCard,
  Percent,
  XCircle,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportRange, setReportRange] = useState('6months');

  useEffect(() => {
    loadAnalytics();
  }, [reportRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await adminAnalyticsApi.getAnalytics({ range: reportRange });
      setData(res);
    } catch (e) {
      adminToast.error('Failed to load analytics telemetry');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!data?.monthlySales) return;
    exportToCSV(data.monthlySales, `technova-sales-report-${reportRange}.csv`);
    adminToast.success('Sales report exported to CSV');
  };

  if (loading || !data) {
    return <div className="p-8 text-center text-slate-400 animate-pulse">Computing business analytics...</div>;
  }

  const { grossSales, discounts, refunds, netRevenue, monthlySales, paymentMethods, cancellationRate } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Financial & Sales Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Reconciliation of gross revenue, promotional deductions, return rates, and net margins.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={reportRange}
            onChange={(e) => setReportRange(e.target.value)}
            className="select-field text-xs py-2 w-36"
          >
            <option value="3months">Last 3 Months</option>
            <option value="6months">Last 6 Months</option>
            <option value="12months">Full Year</option>
          </select>

          <button onClick={handleExportCSV} className="btn-secondary py-2 px-3 text-xs font-semibold">
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Financial Ledger Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="admin-card p-5 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Gross Sales</span>
          <p className="text-2xl font-black text-slate-900">{formatCurrency(grossSales)}</p>
          <span className="text-[10px] text-slate-400 block">Pre-discount item subtotal</span>
        </div>

        <div className="admin-card p-5 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-500">Discounts & Promos</span>
          <p className="text-2xl font-black text-rose-600">-{formatCurrency(discounts)}</p>
          <span className="text-[10px] text-slate-400 block">Coupon redemptions applied</span>
        </div>

        <div className="admin-card p-5 space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500">Refunds / Voided</span>
          <p className="text-2xl font-black text-amber-600">-{formatCurrency(refunds)}</p>
          <span className="text-[10px] text-slate-400 block">Cancelled order clawbacks</span>
        </div>

        <div className="admin-card p-5 space-y-1 bg-gradient-to-br from-blue-50 to-indigo-50/50 border-blue-200">
          <span className="text-[11px] font-black uppercase tracking-wider text-blue-700">Net Realized Revenue</span>
          <p className="text-2xl font-black text-blue-900">{formatCurrency(netRevenue)}</p>
          <span className="text-[10px] text-blue-600 font-semibold block">Net settlement after discounts</span>
        </div>
      </div>

      {/* Monthly Gross vs Net Bar Chart */}
      <div className="admin-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="font-bold text-slate-900 text-sm">Monthly Revenue Comparison (Gross vs Net)</h2>
            <p className="text-[11px] text-slate-400">Chronological volume and margin realization</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-600" /> Gross</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-cyan-400" /> Net</span>
          </div>
        </div>

        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={monthlySales} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
              <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
              <Bar dataKey="gross" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="net" fill="#06B6D4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment Method Split & Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="admin-card space-y-4">
          <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
            Payment Settlement Breakdown
          </h3>
          <CategoryPieChart data={paymentMethods} height={240} />
        </div>

        <div className="admin-card space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
              Operational Efficiency Metrics
            </h3>
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-600 font-medium">Order Cancellation Rate</span>
                <span className="font-bold text-slate-900 font-mono">{cancellationRate}%</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-600 font-medium">Average Order Value (AOV)</span>
                <span className="font-bold text-slate-900 font-mono">₹48,500</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <span className="text-slate-600 font-medium">Fulfillment SLA (Dispatch under 24h)</span>
                <span className="font-bold text-emerald-600 font-mono">98.4%</span>
              </div>
            </div>
          </div>

          <div className="p-3 bg-blue-50 rounded-xl text-[11px] text-blue-800 border border-blue-200">
            Export full transactional ledger as CSV above for audit or accounting software import.
          </div>
        </div>
      </div>
    </div>
  );
}


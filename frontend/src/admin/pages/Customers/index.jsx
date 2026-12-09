import React, { useState, useEffect } from 'react';
import { adminCustomerApi } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { adminToast } from '../../store/useAdminToastStore';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import {
  Users,
  Search,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Calendar,
  ShoppingBag,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusModal, setStatusModal] = useState({ open: false, customer: null, newStatus: '' });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const data = await adminCustomerApi.getCustomers();
      const list = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
      setCustomers(list);
    } catch (e) {
      adminToast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    const c = statusModal.customer;
    const newStatus = statusModal.newStatus;
    if (!c || !newStatus) return;

    try {
      const updated = await adminCustomerApi.updateStatus(c.id, newStatus);
      setCustomers(customers.map((cust) => (cust.id === updated.id ? { ...cust, status: updated.status } : cust)));
      adminToast.success(`Customer ${c.fullName} status updated to ${newStatus}`);
      setStatusModal({ open: false, customer: null, newStatus: '' });
    } catch (e) {
      adminToast.error('Failed to change customer status');
    }
  };

  const filtered = (Array.isArray(customers) ? customers : []).filter(
    (c) =>
      !searchQuery ||
      c.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone?.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Customer Account Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Registered customer accounts, purchase history metrics, and status controls.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="admin-card p-4">
        <div className="relative max-w-sm">
          <input
            type="text"
            placeholder="Search by customer name, email, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-9"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Customers Table */}
      <div className="admin-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
              <tr>
                <th className="p-4">Customer Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone Number</th>
                <th className="p-4">Registered Date</th>
                <th className="p-4">Total Orders</th>
                <th className="p-4">Lifetime Spend</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">Loading customers...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">No customer accounts located.</td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-bold text-slate-900 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                        {c.fullName?.charAt(0) || 'U'}
                      </div>
                      <span>{c.fullName}</span>
                    </td>
                    <td className="p-4 text-slate-600">{c.email}</td>
                    <td className="p-4 font-mono text-slate-600">{c.phone || 'N/A'}</td>
                    <td className="p-4 text-slate-500">{formatDate(c.createdAt)}</td>
                    <td className="p-4 font-bold text-slate-800">{c.totalOrders} Orders</td>
                    <td className="p-4 font-black text-slate-900">{formatCurrency(c.totalSpent)}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {c.status === 'ACTIVE' ? (
                        <button
                          onClick={() => setStatusModal({ open: true, customer: c, newStatus: 'SUSPENDED' })}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => setStatusModal({ open: true, customer: c, newStatus: 'ACTIVE' })}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-emerald-600 hover:bg-emerald-50 transition-colors"
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={statusModal.open}
        title={statusModal.newStatus === 'SUSPENDED' ? 'Suspend Customer Account?' : 'Reactivate Customer Account?'}
        message={`Are you sure you want to change account status for ${statusModal.customer?.fullName} to ${statusModal.newStatus}?`}
        confirmText={statusModal.newStatus === 'SUSPENDED' ? 'Suspend Account' : 'Reactivate Account'}
        isDanger={statusModal.newStatus === 'SUSPENDED'}
        onConfirm={handleToggleStatus}
        onCancel={() => setStatusModal({ open: false, customer: null, newStatus: '' })}
      />
    </div>
  );
}


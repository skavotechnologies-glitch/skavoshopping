import React, { useState, useEffect } from 'react';
import { adminCouponApi } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { adminToast } from '../../store/useAdminToastStore';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { Ticket, Plus, Trash2, X, Tag, Calendar, Check, AlertCircle } from 'lucide-react';

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, coupon: null });

  const [formData, setFormData] = useState({
    code: '',
    type: 'PERCENTAGE', // 'PERCENTAGE' or 'FIXED'
    value: 10,
    minOrderValue: 1000,
    maxDiscount: 2000,
    startDate: '2026-11-01',
    expiryDate: '2026-12-31',
    usageLimit: 500,
    isActive: true,
  });

  useEffect(() => {
    loadCoupons();
  }, []);

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const data = await adminCouponApi.getCoupons();
      const list = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
      setCoupons(list);
    } catch (e) {
      adminToast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      const created = await adminCouponApi.createCoupon(formData);
      setCoupons([created, ...coupons]);
      setModalOpen(false);
      adminToast.success(`Promotional coupon "${created.code}" is now live!`);
    } catch (err) {
      adminToast.error(err.message || 'Error creating coupon');
    }
  };

  const handleDeleteCoupon = async () => {
    const c = deleteModal.coupon;
    if (!c) return;
    try {
      await adminCouponApi.deleteCoupon(c.id);
      setCoupons(coupons.filter((coup) => coup.id !== c.id));
      adminToast.success(`Coupon ${c.code} deleted`);
      setDeleteModal({ open: false, coupon: null });
    } catch (e) {
      adminToast.error('Failed to delete coupon');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Promotional Coupons
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure percentage, fixed rupee, and threshold cart discount campaigns.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({
              code: '',
              type: 'PERCENTAGE',
              value: 10,
              minOrderValue: 1000,
              maxDiscount: 2000,
              startDate: '2026-11-01',
              expiryDate: '2026-12-31',
              usageLimit: 500,
              isActive: true,
            });
            setModalOpen(true);
          }}
          className="btn-primary py-2.5 px-4 text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          <span>Create Coupon</span>
        </button>
      </div>

      <div className="admin-card overflow-hidden p-0">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
            <tr>
              <th className="p-4">Coupon Code</th>
              <th className="p-4">Discount Type</th>
              <th className="p-4">Discount Value</th>
              <th className="p-4">Minimum Order</th>
              <th className="p-4">Redemption Count</th>
              <th className="p-4">Validity Window</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {coupons.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 font-mono font-black text-blue-600 text-sm">
                  {c.code}
                </td>
                <td className="p-4 font-semibold text-slate-700">
                  {c.type === 'PERCENTAGE' ? 'Percentage (%)' : 'Fixed Rupee (₹)'}
                </td>
                <td className="p-4 font-bold text-slate-900">
                  {c.type === 'PERCENTAGE' ? `${c.value}% OFF` : `${formatCurrency(c.value)} OFF`}
                </td>
                <td className="p-4 text-slate-600">
                  {c.minOrderValue > 0 ? formatCurrency(c.minOrderValue) : 'No Minimum'}
                </td>
                <td className="p-4 font-mono text-slate-700">
                  {c.usageCount || 0} / {c.usageLimit}
                </td>
                <td className="p-4 text-slate-500">
                  {formatDate(c.startDate)} ➔ {formatDate(c.expiryDate)}
                </td>
                <td className="p-4">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      c.isActive
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Expired'}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => setDeleteModal({ open: true, coupon: c })}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-100 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Create Promotional Coupon</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. FESTIVE20"
                  className="input-field font-mono font-bold uppercase"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discount Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="select-field"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discount Value *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Min Order Value (₹)</label>
                  <input
                    type="number"
                    value={formData.minOrderValue}
                    onChange={(e) => setFormData({ ...formData, minOrderValue: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Max Cap Discount (₹)</label>
                  <input
                    type="number"
                    value={formData.maxDiscount}
                    onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Valid From</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Expires On</label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Total Usage Limit</label>
                <input
                  type="number"
                  value={formData.usageLimit}
                  onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2 px-4 text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary py-2 px-5 text-xs font-bold">
                  Deploy Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModal.open}
        title="Delete Coupon Campaign?"
        message={`Are you sure you want to deactivate and delete coupon "${deleteModal.coupon?.code}"? Customers will no longer be able to apply it.`}
        confirmText="Delete Coupon"
        isDanger
        onConfirm={handleDeleteCoupon}
        onCancel={() => setDeleteModal({ open: false, coupon: null })}
      />
    </div>
  );
}


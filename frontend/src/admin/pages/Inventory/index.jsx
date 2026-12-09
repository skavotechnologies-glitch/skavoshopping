import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adminInventoryApi } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { adminToast } from '../../store/useAdminToastStore';
import {
  Boxes,
  Plus,
  Minus,
  Search,
  History,
  AlertTriangle,
  RotateCcw,
  Check,
  X,
} from 'lucide-react';

export default function InventoryPage() {
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('adjust');

  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory' or 'logs'

  // Adjustment Modal
  const [adjustModal, setAdjustModal] = useState({
    open: false,
    product: null,
    amount: 10,
    action: 'ADD', // 'ADD' or 'SUBTRACT'
    reason: 'Inbound PO Restock',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, auditLogs] = await Promise.all([
        adminInventoryApi.getInventory(),
        adminInventoryApi.getLogs(),
      ]);
      const prodList = Array.isArray(prods) ? prods : (Array.isArray(prods?.content) ? prods.content : []);
      const logList = Array.isArray(auditLogs) ? auditLogs : (Array.isArray(auditLogs?.content) ? auditLogs.content : []);
      setProducts(prodList);
      setLogs(logList);

      if (highlightId && prodList) {
        const target = prodList.find((p) => String(p.id) === String(highlightId));
        if (target) {
          setAdjustModal({
            open: true,
            product: target,
            amount: 10,
            action: 'ADD',
            reason: 'Inbound PO Restock',
          });
        }
      }
    } catch (e) {
      adminToast.error('Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    const p = adjustModal.product;
    if (!p) return;

    const delta = adjustModal.action === 'ADD' ? Number(adjustModal.amount) : -Number(adjustModal.amount);

    try {
      const res = await adminInventoryApi.adjustStock({
        productId: p.id,
        adjustment: delta,
        reason: `${adjustModal.action === 'ADD' ? 'Restock (+)' : 'Audit (-)'}: ${adjustModal.reason}`,
      });

      setProducts(products.map((prod) => (prod.id === p.id ? (res.product || { ...prod, stockQuantity: prod.stockQuantity + delta }) : prod)));
      if (res.log) setLogs([res.log, ...logs]);
      setAdjustModal({ open: false, product: null, amount: 10, action: 'ADD', reason: '' });
      adminToast.success(`Stock updated for ${p.name || p.title}`);
    } catch (err) {
      adminToast.error('Failed to adjust inventory');
    }
  };

  const filtered = (Array.isArray(products) ? products : []).filter(
    (p) => {
      const prodName = p.name || p.title || '';
      return (
        !searchQuery ||
        prodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Inventory & Stock Auditing
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time warehouse quantities, manual stock adjustments, and immutable movement logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'inventory'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Available Inventory
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'logs'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Movement Audit Trail ({logs.length})
          </button>
        </div>
      </div>

      {activeTab === 'inventory' ? (
        <div className="space-y-4">
          {/* Search */}
          <div className="admin-card p-4">
            <div className="relative max-w-sm">
              <input
                type="text"
                placeholder="Search SKU or hardware item..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-9"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Inventory Table */}
          <div className="admin-card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">SKU Code</th>
                    <th className="p-4">Hardware Item</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Available Qty</th>
                    <th className="p-4">Stock Status</th>
                    <th className="p-4 text-right">Adjustment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((prod) => (
                    <tr key={prod.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-800">{prod.sku}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={prod.primaryImage || prod.thumbnail || (typeof prod.images?.[0] === 'string' ? prod.images[0] : prod.images?.[0]?.imageUrl)}
                            alt=""
                            className="w-8 h-8 object-contain rounded-lg bg-slate-50 p-1 shrink-0"
                          />
                          <span className="font-bold text-slate-900 max-w-xs truncate">{prod.name || prod.title}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-600">{prod.category?.name}</td>
                      <td className="p-4 font-black text-sm text-slate-900">{prod.stockQuantity} units</td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            prod.stockQuantity > 5
                              ? 'bg-emerald-50 text-emerald-700'
                              : prod.stockQuantity > 0
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {prod.stockQuantity > 5 ? 'Healthy Stock' : prod.stockQuantity > 0 ? 'Low Stock Warning' : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() =>
                            setAdjustModal({
                              open: true,
                              product: prod,
                              amount: 10,
                              action: 'ADD',
                              reason: 'Inbound Warehouse Restock',
                            })
                          }
                          className="btn-primary py-1.5 px-3 text-[11px] font-semibold"
                        >
                          <span>Adjust Stock</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Inventory Movement Logs */
        <div className="admin-card overflow-hidden p-0">
          <div className="p-4 bg-slate-50/70 border-b border-slate-200">
            <h3 className="font-bold text-slate-900 text-xs">Immutable Stock Movement Audit Logs</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">SKU / Hardware</th>
                  <th className="p-4">Delta</th>
                  <th className="p-4">Previous ➔ New</th>
                  <th className="p-4">Audit Reason</th>
                  <th className="p-4">Authorized Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="p-4 text-slate-500">{formatDate(log.timestamp, true)}</td>
                    <td className="p-4">
                      <span className="font-mono font-bold text-blue-600 block">{log.sku}</span>
                      <span className="text-[11px] text-slate-700 truncate max-w-xs block">{log.productTitle}</span>
                    </td>
                    <td className="p-4 font-black">
                      <span className={log.adjustment > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                        {log.adjustment > 0 ? `+${log.adjustment}` : log.adjustment}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-slate-600">
                      {log.previousStock} ➔ <strong>{log.newStock}</strong>
                    </td>
                    <td className="p-4 text-slate-600">{log.reason}</td>
                    <td className="p-4 font-medium text-slate-800">{log.adminName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manual Stock Adjustment Modal */}
      {adjustModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-100 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                Manual Inventory Adjustment
              </h3>
              <button
                onClick={() => setAdjustModal({ ...adjustModal, open: false })}
                className="p-1 rounded-lg text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Item Selected:</span>
              <p className="font-bold text-slate-900 text-xs">{adjustModal.product?.title}</p>
              <p className="font-mono text-[11px] text-slate-500">
                SKU: {adjustModal.product?.sku} • Current Stock: <strong>{adjustModal.product?.stockQuantity}</strong>
              </p>
            </div>

            <form onSubmit={handleAdjustSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Adjustment Type</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustModal({ ...adjustModal, action: 'ADD' })}
                    className={`p-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                      adjustModal.action === 'ADD'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Inbound (+ Stock)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustModal({ ...adjustModal, action: 'SUBTRACT' })}
                    className={`p-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                      adjustModal.action === 'SUBTRACT'
                        ? 'border-rose-600 bg-rose-50 text-rose-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Minus className="w-3.5 h-3.5" />
                    <span>Outbound (- Stock)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Quantity *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={adjustModal.amount}
                  onChange={(e) => setAdjustModal({ ...adjustModal, amount: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Adjustment Reason *</label>
                <select
                  value={adjustModal.reason}
                  onChange={(e) => setAdjustModal({ ...adjustModal, reason: e.target.value })}
                  className="select-field"
                >
                  <option value="Inbound PO Restock">Inbound PO Restock</option>
                  <option value="Physical Audit Correction">Physical Audit Correction</option>
                  <option value="Damaged Goods Discarded">Damaged Goods Discarded</option>
                  <option value="Customer Return Restock">Customer Return Restock</option>
                </select>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAdjustModal({ ...adjustModal, open: false })}
                  className="btn-secondary py-2 px-4 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary py-2 px-5 text-xs font-bold">
                  Confirm Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


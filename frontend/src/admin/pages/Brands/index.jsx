import React, { useState, useEffect } from 'react';
import { adminBrandApi, adminProductApi } from '../../services/api';
import { adminToast } from '../../store/useAdminToastStore';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { Award, Plus, Edit2, Trash2, X, ExternalLink } from 'lucide-react';

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg',
    description: 'Authorized OEM partner',
  });

  const [deleteModal, setDeleteModal] = useState({ open: false, brand: null });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [brs, prods] = await Promise.all([
        adminBrandApi.getBrands(),
        adminProductApi.getProducts(),
      ]);
      const brList = Array.isArray(brs) ? brs : (Array.isArray(brs?.content) ? brs.content : []);
      const prodList = Array.isArray(prods) ? prods : (Array.isArray(prods?.content) ? prods.content : []);
      setBrands(brList);
      setProducts(prodList);
    } catch (e) {
      adminToast.error('Failed to load brands');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingBrand(null);
    setFormData({
      name: '',
      slug: '',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg',
      description: 'Authorized OEM partner',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      slug: brand.slug,
      logo: brand.logo || '',
      description: brand.description || 'Authorized OEM partner',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const slug = formData.slug.trim() || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const payload = { ...formData, slug };

    if (editingBrand) {
      setBrands(brands.map((b) => (b.id === editingBrand.id ? { ...b, ...payload } : b)));
      adminToast.success(`Brand "${payload.name}" updated`);
    } else {
      const newBrand = { id: `b-${Date.now()}`, ...payload };
      setBrands([...brands, newBrand]);
      adminToast.success(`Brand "${payload.name}" added`);
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    const brand = deleteModal.brand;
    if (!brand) return;

    // Protection rule: Check if any product references this brand!
    const inUse = products.some((p) => p.brand?.slug === brand.slug || p.brand?.id === brand.id);
    if (inUse) {
      adminToast.error(`Cannot delete brand "${brand.name}": There are catalog products currently assigned to it.`);
      setDeleteModal({ open: false, brand: null });
      return;
    }

    setBrands(brands.filter((b) => b.id !== brand.id));
    adminToast.success(`Brand "${brand.name}" removed`);
    setDeleteModal({ open: false, brand: null });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Brand Partnerships
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage authorized tech OEMs and manufacturer licenses.
          </p>
        </div>

        <button onClick={handleOpenCreate} className="btn-primary py-2.5 px-4 text-xs font-bold">
          <Plus className="w-4 h-4" />
          <span>Add New Brand</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {brands.map((brand) => {
          const count = products.filter((p) => p.brand?.slug === brand.slug || p.brand?.id === brand.id).length;
          return (
            <div
              key={brand.id}
              className="admin-card p-5 flex flex-col justify-between space-y-4 hover:border-blue-400/50 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl bg-slate-50 p-2 border border-slate-100 flex items-center justify-center font-black text-slate-800 text-lg">
                  {brand.name.charAt(0)}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(brand)}
                    className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteModal({ open: true, brand })}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-base">{brand.name}</h3>
                <span className="text-[11px] font-mono text-slate-400 block mb-1">slug: {brand.slug}</span>
                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                  {count} Assigned Devices
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingBrand ? 'Edit Brand' : 'Register New OEM Brand'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Brand Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Sony"
                  className="input-field"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Brand Slug</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="sony"
                  className="input-field font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Logo URL (SVG / PNG)</label>
                <input
                  type="url"
                  value={formData.logo}
                  onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2 px-4 text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary py-2 px-5 text-xs font-bold">
                  Save Brand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModal.open}
        title="Delete Brand Partnership?"
        message={`Are you sure you want to delete brand "${deleteModal.brand?.name}"? Deletion will be rejected if catalog items are currently assigned to it.`}
        confirmText="Delete Brand"
        isDanger
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, brand: null })}
      />
    </div>
  );
}


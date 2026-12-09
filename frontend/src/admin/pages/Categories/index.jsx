import React, { useState, useEffect } from 'react';
import { adminCategoryApi, adminProductApi } from '../../services/api';
import { adminToast } from '../../store/useAdminToastStore';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { FolderTree, Plus, Edit2, Trash2, X, Search, CheckCircle2 } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
    icon: 'Layers',
  });

  const [deleteModal, setDeleteModal] = useState({ open: false, category: null });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cats, prods] = await Promise.all([
        adminCategoryApi.getCategories(),
        adminProductApi.getProducts(),
      ]);
      const catList = Array.isArray(cats) ? cats : (Array.isArray(cats?.content) ? cats.content : []);
      const prodList = Array.isArray(prods) ? prods : (Array.isArray(prods?.content) ? prods.content : []);
      setCategories(catList);
      setProducts(prodList);
    } catch (e) {
      adminToast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
      icon: 'Layers',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      imageUrl: cat.imageUrl || '',
      icon: cat.icon || 'Layers',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const slug = formData.slug.trim() || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const payload = { ...formData, slug };

    try {
      if (editingCategory) {
        setCategories(categories.map((c) => (c.id === editingCategory.id ? { ...c, ...payload } : c)));
        adminToast.success(`Category "${payload.name}" updated`);
      } else {
        const newCat = { id: `cat-${Date.now()}`, ...payload, productCount: 0 };
        setCategories([...categories, newCat]);
        adminToast.success(`Category "${payload.name}" created`);
      }
      setModalOpen(false);
    } catch (e) {
      adminToast.error('Failed to save category');
    }
  };

  const handleDelete = () => {
    const cat = deleteModal.category;
    if (!cat) return;

    // Protection rule: Check if any product references this category!
    const inUse = products.some((p) => p.category?.slug === cat.slug || p.category?.id === cat.id);
    if (inUse) {
      adminToast.error(`Cannot delete category "${cat.name}": There are active catalog products assigned to it.`);
      setDeleteModal({ open: false, category: null });
      return;
    }

    setCategories(categories.filter((c) => c.id !== cat.id));
    adminToast.success(`Category "${cat.name}" deleted`);
    setDeleteModal({ open: false, category: null });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Hardware Categories
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Organize catalog products into consumer departments.
          </p>
        </div>

        <button onClick={handleOpenCreate} className="btn-primary py-2.5 px-4 text-xs font-bold">
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      <div className="admin-card overflow-hidden p-0">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
            <tr>
              <th className="p-4">Category Name</th>
              <th className="p-4">Slug Identifier</th>
              <th className="p-4">Assigned Products</th>
              <th className="p-4">Description</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.map((cat) => {
              const count = products.filter((p) => p.category?.slug === cat.slug || p.category?.id === cat.id).length;
              return (
                <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-900 flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      {cat.name.charAt(0)}
                    </div>
                    <span>{cat.name}</span>
                  </td>
                  <td className="p-4 font-mono text-slate-500">{cat.slug}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                      {count} Products
                    </span>
                  </td>
                  <td className="p-4 text-slate-500 max-w-sm truncate">{cat.description}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(cat)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteModal({ open: true, category: cat })}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingCategory ? 'Edit Category' : 'Create Hardware Category'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Smart Home Gadgets"
                  className="input-field"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">URL Slug</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="smart-home-gadgets"
                  className="input-field font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2 px-4 text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary py-2 px-5 text-xs font-bold">
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModal.open}
        title="Delete Category?"
        message={`Are you sure you want to delete category "${deleteModal.category?.name}"? Deletion will be rejected if catalog products still reference it.`}
        confirmText="Delete Category"
        isDanger
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, category: null })}
      />
    </div>
  );
}


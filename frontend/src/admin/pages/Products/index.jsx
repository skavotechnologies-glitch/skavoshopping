import React, { useState, useEffect } from 'react';
import { adminProductApi, adminCategoryApi, adminBrandApi } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { adminToast } from '../../store/useAdminToastStore';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  ExternalLink,
  Check,
  X,
  Upload,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');

  // Product Modal (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    categoryId: '',
    brandId: '',
    sellingPrice: '',
    originalPrice: '',
    stockQuantity: 10,
    thumbnail: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80',
    shortDescription: '',
    description: '',
    warranty: '100% Tailoring & Fit Guarantee / 1 Year Fabric Quality Assurance',
    deliveryInfo: 'Complimentary Doorstep Delivery & Garment-Bag Packaging',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
  });

  // Delete confirmation
  const [deleteModal, setDeleteModal] = useState({ open: false, product: null });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodsRes, catsRes, brsRes] = await Promise.all([
        adminProductApi.getProducts({ size: 100 }),
        adminCategoryApi.getCategories(),
        adminBrandApi.getBrands(),
      ]);

      const prodsList = Array.isArray(prodsRes)
        ? prodsRes
        : Array.isArray(prodsRes?.content)
        ? prodsRes.content
        : Array.isArray(prodsRes?.items)
        ? prodsRes.items
        : Array.isArray(prodsRes?.data)
        ? prodsRes.data
        : [];

      const catsList = Array.isArray(catsRes)
        ? catsRes
        : Array.isArray(catsRes?.content)
        ? catsRes.content
        : Array.isArray(catsRes?.data)
        ? catsRes.data
        : [];

      const brsList = Array.isArray(brsRes)
        ? brsRes
        : Array.isArray(brsRes?.content)
        ? brsRes.content
        : Array.isArray(brsRes?.data)
        ? brsRes.data
        : [];

      setProducts(prodsList);
      setCategories(catsList);
      setBrands(brsList);
    } catch (e) {
      console.error('[Admin Products] Error loading catalog:', e);
      adminToast.error('Failed to load products: ' + (e.message || 'Check authentication'));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      title: '',
      sku: `TN-SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      categoryId: categories[0]?.id ? String(categories[0].id) : '1',
      brandId: brands[0]?.id ? String(brands[0].id) : '1',
      sellingPrice: '',
      originalPrice: '',
      stockQuantity: 20,
      thumbnail: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
      shortDescription: '',
      description: '',
      warranty: '1 Year Manufacturer Warranty',
      deliveryInfo: 'Free Next-Day Air Shipping',
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      title: product.name || product.title || '',
      sku: product.sku || '',
      categoryId: product.category?.id ? String(product.category.id) : (categories[0]?.id ? String(categories[0].id) : '1'),
      brandId: product.brand?.id ? String(product.brand.id) : (brands[0]?.id ? String(brands[0].id) : '1'),
      sellingPrice: product.sellingPrice != null ? String(product.sellingPrice) : '',
      originalPrice: product.originalPrice != null ? String(product.originalPrice) : '',
      stockQuantity: product.stockQuantity != null ? product.stockQuantity : 10,
      thumbnail: product.primaryImage || product.thumbnail || (typeof product.images?.[0] === 'string' ? product.images[0] : product.images?.[0]?.imageUrl) || '',
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      warranty: product.warrantyInfo || product.warranty || '1 Year Manufacturer Warranty',
      deliveryInfo: product.returnPolicy || product.deliveryInfo || 'Free Next-Day Air Shipping',
      isFeatured: Boolean(product.featured ?? product.isFeatured),
      isBestSeller: Boolean(product.bestSeller ?? product.isBestSeller),
      isNewArrival: Boolean(product.newArrival ?? product.isNewArrival),
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.title.trim()) {
      adminToast.error('Product title is required');
      return;
    }
    if (!formData.sku || !formData.sku.trim()) {
      adminToast.error('SKU is required');
      return;
    }
    const sellPrice = Number(formData.sellingPrice);
    if (!sellPrice || sellPrice <= 0) {
      adminToast.error('Selling price must be greater than zero');
      return;
    }
    setIsSaving(true);

    const origPrice = formData.originalPrice ? Number(formData.originalPrice) : sellPrice;
    const catIdNum = Number(formData.categoryId) || (categories[0]?.id ? Number(categories[0].id) : 1);
    const brandIdNum = Number(formData.brandId) || (brands[0]?.id ? Number(brands[0].id) : 1);

    const categoryObj = categories.find((c) => String(c.id) === String(catIdNum)) || categories[0];
    const brandObj = brands.find((b) => String(b.id) === String(brandIdNum)) || brands[0];

    const payload = {
      name: formData.title.trim(),
      title: formData.title.trim(),
      sku: formData.sku.trim().toUpperCase(),
      categoryId: catIdNum,
      brandId: brandIdNum,
      category: categoryObj,
      brand: brandObj,
      sellingPrice: sellPrice,
      originalPrice: origPrice,
      stockQuantity: Number(formData.stockQuantity) >= 0 ? Number(formData.stockQuantity) : 0,
      thumbnail: formData.thumbnail || '',
      images: formData.thumbnail ? [formData.thumbnail] : [],
      shortDescription: formData.shortDescription || '',
      description: formData.description || formData.shortDescription || '',
      warrantyInfo: formData.warranty || '1 Year Manufacturer Warranty',
      returnPolicy: formData.deliveryInfo || '30-Day Hassle-Free Returns',
      featured: Boolean(formData.isFeatured),
      isFeatured: Boolean(formData.isFeatured),
      bestSeller: Boolean(formData.isBestSeller),
      isBestSeller: Boolean(formData.isBestSeller),
      newArrival: Boolean(formData.isNewArrival),
      isNewArrival: Boolean(formData.isNewArrival),
      active: true,
    };

    try {
      if (editingProduct) {
        const updated = await adminProductApi.updateProduct(editingProduct.id, payload);
        adminToast.success(`Product "${payload.name}" updated successfully`);
      } else {
        const created = await adminProductApi.createProduct(payload);
        adminToast.success(`Product "${payload.name}" added to catalog`);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      adminToast.error(err.message || 'Error saving product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.product) return;
    try {
      await adminProductApi.deleteProduct(deleteModal.product.id);
      adminToast.success('Product deleted permanently');
      setDeleteModal({ open: false, product: null });
      await loadData();
    } catch (err) {
      adminToast.error(err.message);
      setDeleteModal({ open: false, product: null });
    }
  };

  // Filtered Products List
  const filteredProducts = (Array.isArray(products) ? products : []).filter((p) => {
    const prodName = p.name || p.title || '';
    const matchesSearch =
      !searchQuery ||
      prodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      categoryFilter === 'all' ||
      p.category?.slug === categoryFilter ||
      String(p.category?.id) === String(categoryFilter);
    const matchesBrand =
      brandFilter === 'all' ||
      p.brand?.slug === brandFilter ||
      String(p.brand?.id) === String(brandFilter);
    return matchesSearch && matchesCat && matchesBrand;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Product Catalog Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Create, edit, configure specifications, and manage retail hardware inventory.
          </p>
        </div>

        <button onClick={handleOpenCreateModal} className="btn-primary py-2.5 px-4 text-xs font-bold">
          <Plus className="w-4 h-4" />
          <span>Add New Gadget</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="admin-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by title, brand, or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-9"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="select-field text-xs py-2"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>

          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="select-field text-xs py-2"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>{b.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="admin-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Garment / Item</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Category</th>
                <th className="p-4">Brand</th>
                <th className="p-4">Selling Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Badges</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">Loading catalog...</td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">No products match your filter criteria.</td>
                </tr>
              ) : (
                filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.primaryImage || prod.thumbnail || (typeof prod.images?.[0] === 'string' ? prod.images[0] : prod.images?.[0]?.imageUrl)}
                          alt=""
                          className="w-10 h-10 object-contain rounded-xl bg-slate-50 p-1 border border-slate-100 shrink-0"
                        />
                        <div className="max-w-xs">
                          <span className="font-bold text-slate-900 block truncate">{prod.name || prod.title}</span>
                          <span className="text-[10px] text-slate-400">⭐ {prod.averageRating || prod.rating || 5.0} ({prod.totalReviews || prod.reviewCount || 0} reviews)</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-bold text-slate-700">{prod.sku}</td>
                    <td className="p-4 font-medium text-slate-600">{prod.category?.name}</td>
                    <td className="p-4 font-bold text-blue-600">{prod.brand?.name}</td>
                    <td className="p-4 font-bold text-slate-900">{formatCurrency(prod.sellingPrice)}</td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          prod.stockQuantity > 5
                            ? 'bg-emerald-50 text-emerald-700'
                            : prod.stockQuantity > 0
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {prod.stockQuantity} in stock
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-1 flex-wrap">
                        {prod.isFeatured && <span className="text-[9px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded">Featured</span>}
                        {prod.isBestSeller && <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded">Bestseller</span>}
                        {prod.isNewArrival && <span className="text-[9px] bg-cyan-100 text-cyan-800 font-bold px-1.5 py-0.5 rounded">New</span>}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(prod)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100"
                          title="Edit Product"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteModal({ open: true, product: prod })}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-8 shadow-2xl border border-slate-100 my-4 sm:my-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingProduct ? 'Edit Garment Specifications' : 'Add New Sartorial Garment'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Italian Wool Navy Tailored Suit"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">SKU Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="input-field font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category *</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="select-field"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Brand *</label>
                  <select
                    value={formData.brandId}
                    onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                    className="select-field"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                    placeholder="134900"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                    placeholder="144900"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Inventory Quantity *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Image URL (Cloudinary / CDN) *</label>
                <input
                  type="url"
                  required
                  value={formData.thumbnail}
                  onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="input-field"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Short Feature Overview</label>
                <textarea
                  rows={2}
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  placeholder="Titanium frame with A18 Pro Bionic processor..."
                  className="input-field"
                />
              </div>

              {/* Badges Toggles */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span className="font-semibold text-slate-700">Featured</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isBestSeller}
                    onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span className="font-semibold text-slate-700">Best Seller</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isNewArrival}
                    onChange={(e) => setFormData({ ...formData, isNewArrival: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600"
                  />
                  <span className="font-semibold text-slate-700">New Arrival</span>
                </label>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary text-xs py-2 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="btn-primary text-xs py-2 px-6 font-bold"
                >
                  {isSaving ? 'Persisting...' : editingProduct ? 'Save Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModal.open}
        title="Delete Hardware Product?"
        message={`Are you sure you want to permanently delete "${deleteModal.product?.title}"? This action cannot be reversed.`}
        confirmText="Delete Product"
        isDanger
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ open: false, product: null })}
      />
    </div>
  );
}


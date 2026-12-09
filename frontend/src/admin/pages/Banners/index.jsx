import React, { useState, useEffect } from 'react';
import { adminBannerApi } from '../../services/api';
import { adminToast } from '../../store/useAdminToastStore';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { Image, Plus, Trash2, X, ExternalLink, Sparkles, Check } from 'lucide-react';

export default function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, banner: null });

  const [formData, setFormData] = useState({
    type: 'PROMOTIONAL_HERO',
    tag: 'NEW FLAGSHIP',
    headline: '',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80',
    linkUrl: '/shop',
    ctaPrimary: 'Shop Now',
    badge: 'Special Launch Offer',
    price: 99999,
    active: true,
  });

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const data = await adminBannerApi.getBanners();
      const list = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
      setBanners(list);
    } catch (e) {
      adminToast.error('Failed to load promotional banners');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBanner = async (e) => {
    e.preventDefault();
    try {
      const created = await adminBannerApi.createBanner({
        ...formData,
        price: Number(formData.price || 0),
      });
      setBanners([created, ...banners]);
      setModalOpen(false);
      adminToast.success('Promotional hero banner updated on customer homepage!');
    } catch (e) {
      adminToast.error('Failed to save banner');
    }
  };

  const handleDeleteBanner = async () => {
    const b = deleteModal.banner;
    if (!b) return;
    try {
      await adminBannerApi.deleteBanner(b.id);
      setBanners(banners.filter((banner) => banner.id !== b.id));
      adminToast.success('Banner removed from homepage carousel');
      setDeleteModal({ open: false, banner: null });
    } catch (e) {
      adminToast.error('Failed to remove banner');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Homepage Banner & Carousel Manager
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure full-width hero slides, marketing headlines, and promotional campaigns.
          </p>
        </div>

        <button onClick={() => setModalOpen(true)} className="btn-primary py-2.5 px-4 text-xs font-bold">
          <Plus className="w-4 h-4" />
          <span>Add Hero Slide</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {banners.map((b) => (
          <div key={b.id} className="admin-card p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/80">
                <img src={b.imageUrl} alt="" className="w-full h-full object-contain p-4" />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-cyan-500 text-white shadow">
                    {b.tag || 'PROMO'}
                  </span>
                  {b.badge && (
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-rose-500 text-white shadow">
                      {b.badge}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-900 text-base leading-snug">{b.headline}</h3>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{b.description}</p>
                <div className="mt-2 text-xs font-mono text-blue-600 font-semibold">
                  Destination: {b.linkUrl}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Check className="w-3 h-3" /> Live on Customer Store
              </span>

              <button
                onClick={() => setDeleteModal({ open: true, banner: b })}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-8 shadow-2xl border border-slate-100 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Add Promotional Hero Slide</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBanner} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Headline *</label>
                <input
                  type="text"
                  required
                  value={formData.headline}
                  onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                  placeholder="e.g. Sony WH-1000XM5 Noise Canceling"
                  className="input-field"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Promotional Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Industry-leading noise canceling with dual processors..."
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category Tag</label>
                  <input
                    type="text"
                    value={formData.tag}
                    onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                    placeholder="FLAGSHIP LAUNCH"
                    className="input-field uppercase"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Promo Badge</label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="15% Off Limited Deal"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Gadget Image URL (High Res)</label>
                <input
                  type="url"
                  required
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">CTA Destination Link</label>
                  <input
                    type="text"
                    value={formData.linkUrl}
                    onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                    placeholder="/shop or /product/slug"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Starting Price (₹)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2 px-4 text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-primary py-2 px-5 text-xs font-bold">
                  Publish Slide
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModal.open}
        title="Remove Hero Slide?"
        message="Are you sure you want to remove this promotional banner from the customer homepage carousel?"
        confirmText="Remove Slide"
        isDanger
        onConfirm={handleDeleteBanner}
        onCancel={() => setDeleteModal({ open: false, banner: null })}
      />
    </div>
  );
}


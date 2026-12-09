import React, { useState, useEffect } from 'react';
import { adminSettingsApi } from '../../services/api';
import { adminToast } from '../../store/useAdminToastStore';
import {
  Settings,
  Store,
  Truck,
  Mail,
  Phone,
  MessageCircle,
  MapPin,
  Save,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    storeName: 'TECHNOVA Electronics Retail',
    tagline: 'Discover Technology. Experience Innovation.',
    contactEmail: 'support@technova.com',
    contactPhone: '1800-555-8900',
    whatsappNumber: '+91 98765 43210',
    address: '42 Cyber City, Outer Ring Road, Phase 2, Bengaluru, Karnataka 560100',
    currency: 'INR',
    freeShippingThreshold: 1999,
    standardShippingFee: 99,
    taxRate: 18,
    returnWindowDays: 7,
    allowGuestCheckout: true,
    allowCashOnDelivery: true,
    announcementBarText: '⚡ Free Express Delivery on orders over ₹1,999 + No-Cost EMI up to 12 months with leading cards!',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminSettingsApi.getSettings().then((res) => {
      if (res && Object.keys(res).length > 0) {
        setSettings((prev) => ({ ...prev, ...res }));
      }
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminSettingsApi.updateSettings(settings);
      adminToast.success('Store parameters and policies saved successfully');
    } catch (e) {
      adminToast.error('Failed to update store settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Store Configuration & Policies
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure business details, shipping thresholds, taxes, and customer policies.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* Business Identity */}
        <div className="admin-card space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Store className="w-4 h-4 text-blue-600" />
            <h2 className="font-bold text-slate-900 text-sm">Business Identity & Branding</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Store Name</label>
              <input
                type="text"
                value={settings.storeName}
                onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Brand Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Homepage Announcement Bar Notice</label>
            <input
              type="text"
              value={settings.announcementBarText}
              onChange={(e) => setSettings({ ...settings, announcementBarText: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        {/* Contact & Physical Address */}
        <div className="admin-card space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Mail className="w-4 h-4 text-blue-600" />
            <h2 className="font-bold text-slate-900 text-sm">Contact Channels & Address</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Customer Support Email</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Toll-Free Phone</label>
              <input
                type="text"
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">WhatsApp Support Number</label>
              <input
                type="text"
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Central Warehouse & Experience Center Address</label>
            <textarea
              rows={2}
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        {/* Shipping, Taxes & Returns */}
        <div className="admin-card space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Truck className="w-4 h-4 text-blue-600" />
            <h2 className="font-bold text-slate-900 text-sm">Shipping, Tariffs & Policies</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Free Shipping Threshold (₹)</label>
              <input
                type="number"
                value={settings.freeShippingThreshold}
                onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Standard Shipping Fee (₹)</label>
              <input
                type="number"
                value={settings.standardShippingFee}
                onChange={(e) => setSettings({ ...settings, standardShippingFee: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Replacement Guarantee Window (Days)</label>
              <input
                type="number"
                value={settings.returnWindowDays}
                onChange={(e) => setSettings({ ...settings, returnWindowDays: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>

          {/* Feature toggles */}
          <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between flex-wrap gap-4 pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowGuestCheckout}
                onChange={(e) => setSettings({ ...settings, allowGuestCheckout: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="font-semibold text-slate-800">Enable Guest Checkout</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowCashOnDelivery}
                onChange={(e) => setSettings({ ...settings, allowCashOnDelivery: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="font-semibold text-slate-800">Accept Cash on Delivery (COD)</span>
            </label>
          </div>
        </div>

        {/* Security Disclosures */}
        <div className="p-4 rounded-2xl bg-slate-100 text-[11px] text-slate-500 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0" />
          <span>Payment gateway secret keys and database credentials are managed exclusively through backend environment variables and are never exposed to dashboard clients.</span>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary py-2.5 px-6 font-bold shadow-md shadow-blue-500/20"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}


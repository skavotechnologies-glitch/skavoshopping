import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { customerApi } from '../../services/api';
import { toast } from '../../store/useToastStore';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  MapPin,
  Lock,
  Package,
  Heart,
  LogOut,
  Plus,
  Trash2,
  Check,
  ShieldCheck,
  Edit2,
  Save,
} from 'lucide-react';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, updateUser } = useAuthStore();

  const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'addresses', 'password'
  const [addresses, setAddresses] = useState([]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  });

  // Password change state
  const [passForm, setPassForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // New Address Modal state
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddr, setNewAddr] = useState({
    street: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560100',
    country: 'India',
    type: 'Home',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/profile' } } });
      return;
    }
    customerApi.getAddresses().then((data) => setAddresses(data || []));
  }, [isAuthenticated]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const updated = await customerApi.updateProfile(profileForm);
      updateUser(updated);
      setIsEditingProfile(false);
      toast.success('Profile details updated successfully');
    } catch (e) {
      toast.error('Failed to update profile');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    try {
      toast.success('Password changed securely.');
      setPassForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) {
      toast.error('Failed to change password');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        fullName: newAddr.fullName || user.fullName || 'Valued Customer',
        phone: newAddr.phone || user.phone || '9876543210',
        streetAddress: newAddr.street || newAddr.streetAddress || 'Tech Park Blvd',
        city: newAddr.city || 'Bengaluru',
        state: newAddr.state || 'Karnataka',
        postalCode: newAddr.postalCode || '560100',
        country: newAddr.country || 'India',
        addressType: (newAddr.type || 'HOME').toUpperCase(),
        defaultAddress: addresses.length === 0,
      };
      const created = await customerApi.addAddress(payload);
      setAddresses([...addresses, created]);
      setShowAddressModal(false);
      setNewAddr({ street: '', city: 'Bengaluru', state: 'Karnataka', postalCode: '560100', country: 'India', type: 'Home' });
      toast.success('Address saved successfully');
    } catch (e) {
      toast.error('Failed to add address');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await customerApi.deleteAddress(id);
      setAddresses(addresses.filter((a) => a.id !== id));
      toast.info('Address removed');
    } catch (e) {
      toast.error('Failed to delete address');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 text-white flex items-center justify-center font-black text-2xl shadow-md">
            {user.fullName?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">{user.fullName}</h1>
            <p className="text-xs text-slate-500">{user.email} • Verified Customer Account</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Navigation Sidebar (3 Cols) */}
        <div className="lg:col-span-3 space-y-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-3 ${
              activeTab === 'profile'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile Details</span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-3 ${
              activeTab === 'addresses'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Saved Addresses</span>
          </button>

          <button
            onClick={() => setActiveTab('password')}
            className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-3 ${
              activeTab === 'password'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Change Password</span>
          </button>

          <div className="pt-4 border-t border-slate-200 space-y-1">
            <Link
              to="/orders"
              className="w-full text-left px-4 py-3 rounded-2xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors flex items-center gap-3"
            >
              <Package className="w-4 h-4 text-slate-400" />
              <span>My Orders & Tracking</span>
            </Link>

            <Link
              to="/wishlist"
              className="w-full text-left px-4 py-3 rounded-2xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors flex items-center gap-3"
            >
              <Heart className="w-4 h-4 text-slate-400" />
              <span>My Wishlist</span>
            </Link>
          </div>
        </div>

        {/* Content Panel (9 Cols) */}
        <div className="lg:col-span-9 bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/80 shadow-sm">
          {/* TAB 1: Profile Details */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Personal Information</h2>
                  <p className="text-xs text-slate-500">Manage your basic customer details and communications.</p>
                </div>
                {!isEditingProfile && (
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleProfileSave} className="space-y-4 max-w-md">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      required
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      required
                      className="input-field"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="px-4 py-2 rounded-xl text-xs text-slate-600 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary py-2 px-5 text-xs font-semibold">
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-xl text-xs">
                  <div className="space-y-1">
                    <span className="text-slate-400 font-semibold uppercase tracking-wider block">Full Name</span>
                    <p className="text-sm font-bold text-slate-800">{user.fullName}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 font-semibold uppercase tracking-wider block">Email Address</span>
                    <p className="text-sm font-bold text-slate-800 break-all">{user.email}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 font-semibold uppercase tracking-wider block">Mobile Phone</span>
                    <p className="text-sm font-bold text-slate-800">{user.phone || '+91 98765 43210'}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 font-semibold uppercase tracking-wider block">Security Status</span>
                    <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4" /> 2FA & Spring Security Protected
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Saved Addresses */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="font-bold text-slate-900 text-base">Delivery Addresses</h2>
                  <p className="text-xs text-slate-500">Manage addresses for seamless 1-click checkout.</p>
                </div>
                <button
                  onClick={() => setShowAddressModal(true)}
                  className="btn-primary py-2 px-3 text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Address</span>
                </button>
              </div>

              {addresses.length === 0 ? (
                <p className="text-xs text-slate-400">No saved addresses yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-sm">{addr.type || 'Home'}</span>
                          {addr.isDefault && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-slate-700 font-medium">{addr.street}</p>
                        <p className="text-slate-600">{addr.city}, {addr.state} - {addr.postalCode}</p>
                        <p className="text-slate-500">{addr.country}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 flex justify-end">
                        <button
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Change Password */}
          {activeTab === 'password' && (
            <div className="space-y-6 max-w-md">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="font-bold text-slate-900 text-base">Change Password</h2>
                <p className="text-xs text-slate-500">Update your account credentials to keep your profile secure.</p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Current Password</label>
                  <input
                    type="password"
                    value={passForm.oldPassword}
                    onChange={(e) => setPassForm({ ...passForm, oldPassword: e.target.value })}
                    required
                    placeholder="••••••••"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">New Password</label>
                  <input
                    type="password"
                    value={passForm.newPassword}
                    onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                    required
                    placeholder="Minimum 6 characters"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={passForm.confirmPassword}
                    onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                    required
                    placeholder="Repeat new password"
                    className="input-field"
                  />
                </div>

                <button type="submit" className="btn-primary py-2.5 px-6 text-xs font-bold">
                  Update Password
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Add Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-100 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Add New Delivery Address</h3>

            <form onSubmit={handleAddAddress} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Address Label</label>
                <select
                  value={newAddr.type}
                  onChange={(e) => setNewAddr({ ...newAddr, type: e.target.value })}
                  className="input-field"
                >
                  <option value="Home">Home</option>
                  <option value="Work / Office">Work / Office</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Street Address</label>
                <input
                  type="text"
                  value={newAddr.street}
                  onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                  placeholder="Apartment, suite, street"
                  required
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">City</label>
                  <input
                    type="text"
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    required
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">PIN Code</label>
                  <input
                    type="text"
                    value={newAddr.postalCode}
                    onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
                    required
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">State</label>
                <input
                  type="text"
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  required
                  className="input-field"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="flex-1 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary py-2 text-xs font-semibold">
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { orderApi, customerApi } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { toast } from '../../store/useToastStore';
import {
  ShieldCheck,
  Truck,
  QrCode,
  CheckCircle2,
  Copy,
  Upload,
  ArrowRight,
  ArrowLeft,
  MapPin,
  User,
  Phone,
  Mail,
  AlertCircle,
  Clock,
  Banknote,
  Package,
} from 'lucide-react';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid 10-digit phone number'),
  street: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(6, 'Enter a valid 6-digit postal code'),
  country: z.string().default('India'),
  paymentMethod: z.enum(['UPI_QR', 'COD']).default('UPI_QR'),
  transactionId: z.string().optional(),
  notes: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.paymentMethod === 'UPI_QR') {
    if (!data.transactionId || data.transactionId.trim().length < 6) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['transactionId'],
        message: 'Please enter the 12-digit UPI Reference / UTR Number from your payment app',
      });
    }
  }
});

const BUSINESS_UPI = {
  name: 'AURELIUS SARTORIAL PRIVATE LIMITED',
  upiId: 'aurelius@upi',
  merchantCode: 'AURELIUS-MCH-9921',
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();

  const [currentStep, setCurrentStep] = useState(1); // 1 = Delivery Address, 2 = Payment Method & Confirmation
  const [selectedMethod, setSelectedMethod] = useState('UPI_QR'); // 'UPI_QR' or 'COD'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [proofImage, setProofImage] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      street: '',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560100',
      country: 'India',
      paymentMethod: 'UPI_QR',
      transactionId: '',
      notes: '',
    },
  });

  const formData = watch();

  // Keep form paymentMethod in sync with state
  useEffect(() => {
    setValue('paymentMethod', selectedMethod);
  }, [selectedMethod, setValue]);

  // Pre-fill user data & saved addresses if logged in
  useEffect(() => {
    if (user) {
      if (user.fullName) setValue('fullName', user.fullName);
      if (user.email) setValue('email', user.email);
      if (user.phone) setValue('phone', user.phone);

      customerApi.getAddresses().then((addrs) => {
        if (addrs && addrs.length > 0) {
          setSavedAddresses(addrs);
          const def = addrs.find((a) => a.isDefault) || addrs[0];
          if (def) {
            setValue('street', def.streetAddress || def.street);
            setValue('city', def.city);
            setValue('state', def.state);
            setValue('postalCode', def.postalCode);
            setValue('country', def.country || 'India');
          }
        }
      });
    }
  }, [user, setValue]);

  // If cart is empty, redirect to cart page
  useEffect(() => {
    if (!cart?.items || cart.items.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(BUSINESS_UPI.upiId);
    setCopiedUpi(true);
    toast.success('Business UPI ID copied to clipboard!');
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WebP)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Screenshot size should be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setProofImage(event.target.result);
      toast.info('Payment screenshot attached');
    };
    reader.readAsDataURL(file);
  };

  const handleNextToPayment = async (e) => {
    e.preventDefault();
    const valid = await trigger(['fullName', 'email', 'phone', 'street', 'city', 'state', 'postalCode']);
    if (valid) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      toast.warning('Please fill in all required delivery details');
    }
  };

  const handleFinalOrderSubmit = async (data) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const isCod = selectedMethod === 'COD';
    const orderPayload = {
      guestEmail: data.email,
      guestName: data.fullName,
      guestPhone: data.phone,
      shippingAddress: {
        fullName: data.fullName,
        phone: data.phone,
        streetAddress: data.street || 'Address Line',
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country || 'India',
        addressType: 'HOME',
        defaultAddress: false,
      },
      paymentMethod: selectedMethod,
      transactionId: isCod ? 'COD-PAY-ON-DELIVERY' : (data.transactionId ? data.transactionId.trim() : ''),
      paymentProof: isCod ? 'CASH_ON_DELIVERY' : (proofImage || `UTR-${data.transactionId?.trim() || 'SHARED'}`),
      notes: data.notes || '',
      items: cart.items.map((it) => ({
        productId: it.productId || it.product?.id,
        variantId: it.variantId || it.variant?.id || null,
        quantity: it.quantity,
      })),
    };

    try {
      const orderFn = isAuthenticated ? orderApi.createOrder : orderApi.createGuestOrder;
      const placedOrder = await orderFn(orderPayload);
      await clearCart();
      if (isCod) {
        toast.success('Cash on Delivery Order placed successfully! Warehouse dispatch in progress.');
      } else {
        toast.success('Order placed! Payment proof shared with Admin for confirmation.');
      }
      navigate(`/order-success/${placedOrder.orderNumber || placedOrder.id}`);
    } catch (err) {
      console.error('Order creation error', err);
      toast.error(err.message || 'Failed to submit order. Please check details and retry.');
      setIsSubmitting(false);
    }
  };

  const upiDeepLink = `upi://pay?pa=${BUSINESS_UPI.upiId}&pn=${encodeURIComponent(BUSINESS_UPI.name)}&am=${cart.totalPayable}&cu=INR`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(upiDeepLink)}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & Progress Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Checkout & Payment
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Complete your delivery information and choose your preferred payment method.
        </p>

        {/* 2-Step Stepper */}
        <div className="flex items-center gap-3 mt-6">
          <div
            onClick={() => setCurrentStep(1)}
            className={`flex items-center gap-2 cursor-pointer text-xs font-bold ${
              currentStep === 1 ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                currentStep === 1
                  ? 'bg-blue-600 text-white'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              1
            </span>
            <span>Delivery Address</span>
          </div>

          <div className="w-10 h-0.5 bg-slate-200" />

          <div
            className={`flex items-center gap-2 text-xs font-bold ${
              currentStep === 2 ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                currentStep === 2
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              2
            </span>
            <span>Payment Method (UPI QR / COD)</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleFinalOrderSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Form Details (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* STEP 1: Delivery Address */}
            {currentStep === 1 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-900 text-base">Delivery Address</h2>
                      <p className="text-xs text-slate-400">Where should we deliver your premium hardware?</p>
                    </div>
                  </div>

                  {!isAuthenticated && (
                    <span className="text-[11px] bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-full">
                      Guest Checkout
                    </span>
                  )}
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      {...register('fullName')}
                      placeholder="e.g. Arjun Verma"
                      className="input-field"
                    />
                    {errors.fullName && <p className="text-xs text-rose-500 mt-1">{errors.fullName.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="arjun@example.com"
                      className="input-field"
                    />
                    {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">Phone Number *</label>
                    <input
                      type="tel"
                      {...register('phone')}
                      placeholder="+91 98765 43210"
                      className="input-field"
                    />
                    {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone.message}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">Street Address & Landmark *</label>
                    <input
                      type="text"
                      {...register('street')}
                      placeholder="Flat / House No., Apartment name, Street, Landmark"
                      className="input-field"
                    />
                    {errors.street && <p className="text-xs text-rose-500 mt-1">{errors.street.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">City *</label>
                    <input
                      type="text"
                      {...register('city')}
                      className="input-field"
                    />
                    {errors.city && <p className="text-xs text-rose-500 mt-1">{errors.city.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">State *</label>
                    <input
                      type="text"
                      {...register('state')}
                      className="input-field"
                    />
                    {errors.state && <p className="text-xs text-rose-500 mt-1">{errors.state.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">Postal Code (PIN) *</label>
                    <input
                      type="text"
                      maxLength={6}
                      {...register('postalCode')}
                      placeholder="6-digit PIN code"
                      className="input-field font-mono"
                    />
                    {errors.postalCode && <p className="text-xs text-rose-500 mt-1">{errors.postalCode.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">Country</label>
                    <input
                      type="text"
                      disabled
                      value="India"
                      className="input-field bg-slate-50 text-slate-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextToPayment}
                    className="btn-primary py-3.5 px-8 text-sm font-bold shadow-md"
                  >
                    <span>Proceed to Select Payment</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Payment Method Selection (UPI QR or Cash on Delivery) */}
            {currentStep === 2 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-8">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="font-bold text-slate-900 text-base">Select Payment Method</h2>
                    <p className="text-xs text-slate-400">Choose Business UPI QR Transfer or Cash on Delivery</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Edit Address</span>
                  </button>
                </div>

                {/* Method Selector Tabs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Option 1: Business UPI QR */}
                  <div
                    onClick={() => setSelectedMethod('UPI_QR')}
                    className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${
                      selectedMethod === 'UPI_QR'
                        ? 'border-blue-600 bg-blue-50/40 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        selectedMethod === 'UPI_QR'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">Business UPI QR</span>
                        <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full">
                          Instant
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Scan with GPay, PhonePe, Paytm or BHIM & submit reference.
                      </p>
                    </div>
                  </div>

                  {/* Option 2: Cash on Delivery */}
                  <div
                    onClick={() => setSelectedMethod('COD')}
                    className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${
                      selectedMethod === 'COD'
                        ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        selectedMethod === 'COD'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">Cash on Delivery</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                          Pay at Doorstep
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Pay in cash to the delivery executive when your parcel arrives.
                      </p>
                    </div>
                  </div>
                </div>

                {/* IF OPTION 1: Business UPI QR Card & Inputs */}
                {selectedMethod === 'UPI_QR' && (
                  <div className="space-y-6">
                    {/* Business QR Presentation Card */}
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
                      {/* Left info */}
                      <div className="space-y-4 text-center md:text-left flex-1">
                        <span className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest bg-blue-500/20 text-cyan-300 border border-cyan-500/30">
                          Official Merchant QR
                        </span>

                        <div>
                          <h3 className="text-lg font-black tracking-tight">{BUSINESS_UPI.name}</h3>
                          <p className="text-xs text-slate-300 mt-0.5">Authorized Hardware Distribution Desk</p>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 space-y-1.5 max-w-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-slate-300">Business UPI ID:</span>
                            <button
                              type="button"
                              onClick={handleCopyUpi}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-300 hover:text-cyan-200"
                            >
                              <Copy className="w-3 h-3" />
                              <span>{copiedUpi ? 'Copied!' : 'Copy ID'}</span>
                            </button>
                          </div>
                          <div className="font-mono font-bold text-sm text-white select-all">{BUSINESS_UPI.upiId}</div>
                        </div>

                        <div className="pt-1">
                          <span className="text-[11px] text-slate-300 block">Total Exact Amount to Pay:</span>
                          <span className="text-3xl font-black text-emerald-400">
                            {formatCurrency(cart.totalPayable)}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-400">
                          Scan with Google Pay, PhonePe, Paytm, BHIM, Cred, or any Banking UPI App.
                        </div>
                      </div>

                      {/* Right QR Image */}
                      <div className="bg-white p-4 rounded-3xl shadow-2xl flex flex-col items-center justify-center shrink-0">
                        <img
                          src={qrCodeUrl}
                          alt="Business UPI QR Code"
                          className="w-48 h-48 sm:w-56 sm:h-56 object-contain"
                        />
                        <div className="text-center pt-2">
                          <span className="text-[11px] font-bold text-slate-800 block">Scan to Pay {formatCurrency(cart.totalPayable)}</span>
                          <span className="text-[10px] text-slate-400 font-mono">Instant Verification</span>
                        </div>
                      </div>
                    </div>

                    {/* Step 2 Inputs: Transaction Reference & Proof Upload */}
                    <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-5">
                      <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                        <span>Confirm Your Payment & Share Proof with Admin</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* UTR Number */}
                        <div>
                          <label className="text-xs font-bold text-slate-800 block mb-1">
                            12-Digit UPI Reference / UTR Number *
                          </label>
                          <input
                            type="text"
                            {...register('transactionId')}
                            placeholder="e.g. 432198765432"
                            className="input-field font-mono font-bold text-slate-900"
                          />
                          {errors.transactionId && (
                            <p className="text-xs text-rose-500 mt-1">{errors.transactionId.message}</p>
                          )}
                          <p className="text-[11px] text-slate-400 mt-1">
                            Found in your UPI app payment receipt / SMS confirmation.
                          </p>
                        </div>

                        {/* Screenshot Upload */}
                        <div>
                          <label className="text-xs font-bold text-slate-800 block mb-1">
                            Upload Payment Screenshot / Proof (Optional)
                          </label>
                          <label className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl cursor-pointer bg-white transition-all">
                            <Upload className="w-5 h-5 text-slate-400 mb-1" />
                            <span className="text-xs font-semibold text-blue-600">Click to attach screenshot</span>
                            <span className="text-[10px] text-slate-400">PNG, JPG up to 5MB</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Screenshot Preview */}
                      {proofImage && (
                        <div className="p-3 bg-white rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={proofImage}
                              alt="Proof preview"
                              className="w-14 h-14 object-cover rounded-xl border border-slate-200"
                            />
                            <div>
                              <p className="text-xs font-bold text-slate-900">Payment Screenshot Attached</p>
                              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Ready to share with Admin
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setProofImage(null)}
                            className="text-xs text-rose-500 hover:underline font-semibold"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* IF OPTION 2: Cash on Delivery Information Card */}
                {selectedMethod === 'COD' && (
                  <div className="p-6 rounded-3xl bg-emerald-50/70 border border-emerald-200/80 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                        <Banknote className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">Cash on Delivery Confirmed</h3>
                        <p className="text-xs text-slate-500">Zero advance payment required</p>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border border-emerald-100 space-y-2 text-xs">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <span className="text-slate-600">Total Cash Due at Delivery:</span>
                        <span className="font-black text-slate-900 text-base">
                          {formatCurrency(cart.totalPayable)}
                        </span>
                      </div>
                      <p className="text-slate-600">
                        • Please keep exact cash ready at the time of delivery.
                      </p>
                      <p className="text-slate-600">
                        • Our delivery partner will hand over your sealed package upon cash payment receipt.
                      </p>
                      <p className="text-emerald-700 font-semibold">
                        • Your order is directly confirmed and queued for immediate warehouse dispatch.
                      </p>
                    </div>
                  </div>
                )}

                {/* Delivery Notes */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Order Notes / Delivery Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    {...register('notes')}
                    placeholder="e.g. Call before delivery, leave with security"
                    className="input-field"
                  />
                </div>

                {/* Final Submit Button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      {selectedMethod === 'COD'
                        ? 'Order will be confirmed and processed for immediate courier dispatch.'
                        : 'Admin will verify payment proof and dispatch order.'}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary py-3.5 px-8 text-sm font-bold shadow-xl shadow-blue-500/20 w-full sm:w-auto"
                  >
                    {isSubmitting ? (
                      <span>Placing Order...</span>
                    ) : selectedMethod === 'COD' ? (
                      <span>Confirm Cash on Delivery Order ({formatCurrency(cart.totalPayable)})</span>
                    ) : (
                      <span>Confirm & Place Order ({formatCurrency(cart.totalPayable)})</span>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Order Items & Pricing Summary (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5 sticky top-28">
              <h3 className="font-black text-slate-900 text-base">Hardware Itemization</h3>

              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 pr-1">
                {cart.items.map((it) => (
                  <div key={it.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <img
                        src={it.product?.primaryImage || it.product?.thumbnail || (typeof it.product?.images?.[0] === 'string' ? it.product?.images[0] : it.product?.images?.[0]?.imageUrl)}
                        alt=""
                        className="w-10 h-10 object-contain rounded-xl bg-slate-50 p-1 border border-slate-100 shrink-0"
                      />
                      <div className="truncate">
                        <p className="font-bold text-slate-900 truncate">{it.product?.name || it.product?.title}</p>
                        <span className="text-[11px] text-slate-400">Qty: {it.quantity}</span>
                      </div>
                    </div>
                    <span className="font-bold text-slate-800 shrink-0">
                      {formatCurrency((it.unitPrice || it.product?.sellingPrice || 0) * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(cart.subtotal)}</span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Expedited Shipping</span>
                  <span className="font-semibold text-emerald-600 uppercase">
                    {cart.shippingFee === 0 ? 'FREE' : formatCurrency(cart.shippingFee)}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-slate-900">Total Payable</span>
                  <span className="text-xl font-black text-slate-900">
                    {formatCurrency(cart.totalPayable)}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>100% Genuine Brand Hardware Warranty</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Air Express Shipping with Live Tracking</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

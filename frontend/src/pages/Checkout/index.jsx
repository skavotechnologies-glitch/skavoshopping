import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { orderApi, customerApi, paymentApi } from '../../services/api';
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
  Clock,
  Banknote,
  CreditCard,
  Lock,
} from 'lucide-react';

const RAZORPAY_FALLBACK_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_TfxHIvOznr6zIN';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid 10-digit phone number'),
  street: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(6, 'Enter a valid 6-digit postal code'),
  country: z.string().default('India'),
  paymentMethod: z.enum(['RAZORPAY', 'UPI_QR', 'COD']).default('RAZORPAY'),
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

function ensureRazorpayLoaded() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existingScript = document.querySelector('script[src*="checkout.razorpay.com/v1/checkout.js"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existingScript.addEventListener('error', () => resolve(false));
      setTimeout(() => resolve(Boolean(window.Razorpay)), 2500);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();

  const [currentStep, setCurrentStep] = useState(1); // 1 = Delivery Address, 2 = Payment Method & Confirmation
  const [selectedMethod, setSelectedMethod] = useState('RAZORPAY'); // 'RAZORPAY' | 'UPI_QR' | 'COD'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [proofImage, setProofImage] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [pendingRazorpayOrder, setPendingRazorpayOrder] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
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
      paymentMethod: 'RAZORPAY',
      transactionId: '',
      notes: '',
    },
  });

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
      }).catch(() => {});
    }
  }, [user, setValue]);

  // If cart is empty and no pending Razorpay order is waiting for payment, redirect to cart
  useEffect(() => {
    if ((!cart?.items || cart.items.length === 0) && !pendingRazorpayOrder) {
      navigate('/cart');
    }
  }, [cart, pendingRazorpayOrder, navigate]);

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

  const launchRazorpayCheckout = async (placedOrder, customerData) => {
    const sdkLoaded = await ensureRazorpayLoaded();
    if (!sdkLoaded || !window.Razorpay) {
      throw new Error('Razorpay Checkout SDK could not be loaded. Please check your internet connection and try again.');
    }

    const orderNum = placedOrder.orderNumber || placedOrder.id;
    const orderTotal = Number(placedOrder.totalAmount ?? placedOrder.totalPayable ?? cart.totalPayable ?? 0);

    let rzpOrderData = null;
    try {
      rzpOrderData = await paymentApi.createRazorpayOrder({
        orderNumber: String(orderNum),
        amount: orderTotal,
        currency: 'INR',
      });
    } catch (e) {
      // Fallback to direct key checkout parameters if initiate endpoint fails
      rzpOrderData = {
        razorpayOrderId: placedOrder.razorpayOrderId || null,
        amount: orderTotal,
        amountInPaise: Math.round(orderTotal * 100),
        currency: 'INR',
        keyId: placedOrder.razorpayKeyId || RAZORPAY_FALLBACK_KEY,
        serverOrderCreated: false,
      };
    }

    const keyId = rzpOrderData?.keyId || placedOrder.razorpayKeyId || RAZORPAY_FALLBACK_KEY;
    const amountInPaise = rzpOrderData?.amountInPaise || Math.round(orderTotal * 100);

    const options = {
      key: keyId,
      amount: amountInPaise,
      currency: rzpOrderData?.currency || 'INR',
      name: 'AURELIUS SARTORIAL',
      description: `Order #${orderNum}`,
      prefill: {
        name: customerData.fullName,
        email: customerData.email,
        contact: customerData.phone,
      },
      notes: {
        store_order_number: String(orderNum),
        shipping_city: customerData.city,
      },
      theme: {
        color: '#1c1917',
      },
      modal: {
        ondismiss: () => {
          setIsSubmitting(false);
          toast.warning('Razorpay checkout closed. Click Pay with Razorpay to complete your payment.');
        },
      },
      handler: async (response) => {
        try {
          setIsSubmitting(true);
          await paymentApi.verifyRazorpay({
            orderNumber: String(orderNum),
            razorpayOrderId: response.razorpay_order_id || rzpOrderData?.razorpayOrderId || '',
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature || '',
          });
          setPendingRazorpayOrder(null);
          await clearCart();
          toast.success('Payment verified via Razorpay! Your bespoke order is confirmed.');
          navigate(`/order-success/${orderNum}`);
        } catch (verifyErr) {
          console.error('Razorpay verification error:', verifyErr);
          toast.error(verifyErr.message || 'Payment verification failed. Please contact support with Payment ID: ' + response.razorpay_payment_id);
          setIsSubmitting(false);
        }
      },
    };

    // Only attach order_id when generated by Razorpay Orders API (with live secret)
    if (rzpOrderData?.serverOrderCreated && rzpOrderData?.razorpayOrderId) {
      options.order_id = rzpOrderData.razorpayOrderId;
    }

    const rzpInstance = new window.Razorpay(options);
    rzpInstance.on('payment.failed', (failureRes) => {
      const reason = failureRes?.error?.description || 'Payment declined or cancelled.';
      toast.error(`Razorpay Payment Failed: ${reason}`);
      setIsSubmitting(false);
    });
    rzpInstance.open();
  };

  const handleFinalOrderSubmit = async (data) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const isRazorpay = selectedMethod === 'RAZORPAY';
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
      couponCode: cart.couponCode || undefined,
      transactionId: isCod
        ? 'COD-PAY-ON-DELIVERY'
        : isRazorpay
        ? 'RAZORPAY-PENDING'
        : (data.transactionId ? data.transactionId.trim() : ''),
      paymentProof: isCod
        ? 'CASH_ON_DELIVERY'
        : isRazorpay
        ? `RAZORPAY_CHECKOUT:${RAZORPAY_FALLBACK_KEY}`
        : (proofImage || `UTR-${data.transactionId?.trim() || 'SHARED'}`),
      notes: data.notes || '',
      items: cart.items.map((it) => ({
        productId: it.productId || it.product?.id,
        variantId: it.variantId || it.variant?.id || null,
        quantity: it.quantity,
      })),
    };

    try {
      let placedOrder = pendingRazorpayOrder;

      if (!placedOrder || !isRazorpay) {
        const orderFn = isAuthenticated ? orderApi.createOrder : orderApi.createGuestOrder;
        placedOrder = await orderFn(orderPayload);
      }

      if (isRazorpay) {
        setPendingRazorpayOrder(placedOrder);
        await launchRazorpayCheckout(placedOrder, data);
        return;
      }

      await clearCart();
      if (isCod) {
        toast.success('Cash on Delivery Order placed successfully! Atelier dispatch in progress.');
      } else {
        toast.success('Order placed! Payment proof shared with Atelier Director for confirmation.');
      }
      navigate(`/order-success/${placedOrder.orderNumber || placedOrder.id}`);
    } catch (err) {
      console.error('Order creation error', err);
      toast.error(err.message || 'Failed to submit order. Please check details and retry.');
      setIsSubmitting(false);
    }
  };

  const displayAmount = pendingRazorpayOrder?.totalAmount ?? pendingRazorpayOrder?.totalPayable ?? cart.totalPayable;
  const upiDeepLink = `upi://pay?pa=${BUSINESS_UPI.upiId}&pn=${encodeURIComponent(BUSINESS_UPI.name)}&am=${displayAmount}&cu=INR`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(upiDeepLink)}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title & Progress Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight font-serif">
          Atelier Checkout & Payment
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Complete your delivery address and select Razorpay Online Payment, UPI QR, or Cash on Delivery.
        </p>

        {/* 2-Step Stepper */}
        <div className="flex items-center gap-3 mt-6">
          <div
            onClick={() => !pendingRazorpayOrder && setCurrentStep(1)}
            className={`flex items-center gap-2 cursor-pointer text-xs font-bold ${
              currentStep === 1 ? 'text-stone-900' : 'text-stone-400'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                currentStep === 1
                  ? 'bg-stone-900 text-white'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              1
            </span>
            <span>Delivery Address</span>
          </div>

          <div className="w-10 h-0.5 bg-stone-200" />

          <div
            className={`flex items-center gap-2 text-xs font-bold ${
              currentStep === 2 ? 'text-stone-900' : 'text-stone-400'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                currentStep === 2
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-200 text-stone-600'
              }`}
            >
              2
            </span>
            <span>Payment Method (Razorpay / UPI / COD)</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleFinalOrderSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Form Details (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* STEP 1: Delivery Address */}
            {currentStep === 1 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center font-bold">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-stone-900 text-base">Delivery Address</h2>
                      <p className="text-xs text-stone-400">Where should we dispatch your bespoke menswear?</p>
                    </div>
                  </div>

                  {!isAuthenticated && (
                    <span className="text-[11px] bg-stone-100 text-stone-600 font-semibold px-2.5 py-1 rounded-full">
                      Guest Checkout
                    </span>
                  )}
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-stone-700 block mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      {...register('fullName')}
                      placeholder="e.g. Arjun Verma"
                      className="input-field"
                    />
                    {errors.fullName && <p className="text-xs text-rose-500 mt-1">{errors.fullName.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-stone-700 block mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="arjun@example.com"
                      className="input-field"
                    />
                    {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-stone-700 block mb-1.5">Phone Number *</label>
                    <input
                      type="tel"
                      {...register('phone')}
                      placeholder="+91 98765 43210"
                      className="input-field"
                    />
                    {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone.message}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-stone-700 block mb-1.5">Street Address & Landmark *</label>
                    <input
                      type="text"
                      {...register('street')}
                      placeholder="Flat / House No., Residence Name, Street, Landmark"
                      className="input-field"
                    />
                    {errors.street && <p className="text-xs text-rose-500 mt-1">{errors.street.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-stone-700 block mb-1.5">City *</label>
                    <input
                      type="text"
                      {...register('city')}
                      className="input-field"
                    />
                    {errors.city && <p className="text-xs text-rose-500 mt-1">{errors.city.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-stone-700 block mb-1.5">State *</label>
                    <input
                      type="text"
                      {...register('state')}
                      className="input-field"
                    />
                    {errors.state && <p className="text-xs text-rose-500 mt-1">{errors.state.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-stone-700 block mb-1.5">Postal Code (PIN) *</label>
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
                    <label className="text-xs font-bold text-stone-700 block mb-1.5">Country</label>
                    <input
                      type="text"
                      disabled
                      value="India"
                      className="input-field bg-stone-50 text-stone-500 cursor-not-allowed"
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

            {/* STEP 2: Payment Method Selection */}
            {currentStep === 2 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm space-y-8">
                <div className="flex items-center justify-between pb-4 border-b border-stone-100">
                  <div>
                    <h2 className="font-bold text-stone-900 text-base">Select Payment Method</h2>
                    <p className="text-xs text-stone-400">
                      Pay instantly online via Razorpay (Cards/UPI/NetBanking), Business UPI QR, or Cash on Delivery
                    </p>
                  </div>

                  {!pendingRazorpayOrder && (
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-stone-800"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Edit Address</span>
                    </button>
                  )}
                </div>

                {pendingRazorpayOrder && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
                    <div className="text-xs text-amber-900">
                      <span className="font-bold block">Order #{pendingRazorpayOrder.orderNumber || pendingRazorpayOrder.id} Reserved</span>
                      <span>Complete your Razorpay payment below to confirm dispatch immediately.</span>
                    </div>
                    <span className="font-mono font-bold text-sm text-amber-900 shrink-0">
                      {formatCurrency(displayAmount)}
                    </span>
                  </div>
                )}

                {/* Method Selector Tabs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Option 1: Razorpay Online Payment */}
                  <div
                    onClick={() => setSelectedMethod('RAZORPAY')}
                    className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                      selectedMethod === 'RAZORPAY'
                        ? 'border-stone-900 bg-stone-50 shadow-sm'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        selectedMethod === 'RAZORPAY'
                          ? 'bg-stone-900 text-amber-400'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-stone-900 text-sm">Razorpay Online</span>
                        <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                          Recommended
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1">
                        Cards, UPI, NetBanking & Wallets with instant confirmation.
                      </p>
                    </div>
                  </div>

                  {/* Option 2: Business UPI QR */}
                  <div
                    onClick={() => !pendingRazorpayOrder && setSelectedMethod('UPI_QR')}
                    className={`p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                      pendingRazorpayOrder ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${
                      selectedMethod === 'UPI_QR'
                        ? 'border-blue-600 bg-blue-50/40 shadow-sm'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        selectedMethod === 'UPI_QR'
                          ? 'bg-blue-600 text-white'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-stone-900 text-sm">Direct UPI QR</span>
                        <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full">
                          Manual UTR
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1">
                        Scan QR with GPay, PhonePe, Paytm & submit UTR.
                      </p>
                    </div>
                  </div>

                  {/* Option 3: Cash on Delivery */}
                  <div
                    onClick={() => !pendingRazorpayOrder && setSelectedMethod('COD')}
                    className={`p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                      pendingRazorpayOrder ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${
                      selectedMethod === 'COD'
                        ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                        : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        selectedMethod === 'COD'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-stone-900 text-sm">Cash on Delivery</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                          Doorstep Pay
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1">
                        Pay cash upon white-glove parcel delivery.
                      </p>
                    </div>
                  </div>
                </div>

                {/* IF OPTION 1: Razorpay Secure Gateway Card */}
                {selectedMethod === 'RAZORPAY' && (
                  <div className="p-6 rounded-3xl bg-gradient-to-br from-stone-950 via-stone-900 to-stone-800 text-white shadow-xl space-y-5 border border-stone-800">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-amber-500/20 text-amber-300 border border-amber-400/30">
                          <Lock className="w-3 h-3" />
                          Razorpay 256-Bit Secured Gateway
                        </span>
                        <h3 className="text-lg font-bold tracking-tight pt-1">
                          Instant Online Payment via Razorpay
                        </h3>
                        <p className="text-xs text-stone-300">
                          Pay securely with Credit/Debit Cards, Google Pay, PhonePe, Paytm UPI, NetBanking, or EMI.
                        </p>
                      </div>

                      <div className="bg-white/10 px-4 py-3 rounded-2xl border border-white/15 text-right shrink-0">
                        <span className="text-[10px] text-stone-300 uppercase tracking-wider block">Amount Payable</span>
                        <span className="text-2xl font-black text-amber-400">{formatCurrency(displayAmount)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
                      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                        <span className="font-bold text-white block">UPI Instant</span>
                        <span className="text-stone-400">GPay, PhonePe, BHIM</span>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                        <span className="font-bold text-white block">Cards</span>
                        <span className="text-stone-400">Visa, Mastercard, RuPay</span>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                        <span className="font-bold text-white block">NetBanking</span>
                        <span className="text-stone-400">HDFC, ICICI, SBI & more</span>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-xl p-3">
                        <span className="font-bold text-white block">Gateway ID</span>
                        <span className="text-amber-300 font-mono text-[10px]">{RAZORPAY_FALLBACK_KEY}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-stone-300">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        Clicking <strong>Pay Securely with Razorpay</strong> will open the official Razorpay payment modal. Your order is confirmed immediately upon completion.
                      </span>
                    </div>
                  </div>
                )}

                {/* IF OPTION 2: Business UPI QR Card & Inputs */}
                {selectedMethod === 'UPI_QR' && (
                  <div className="space-y-6">
                    <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="space-y-4 text-center md:text-left flex-1">
                        <span className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest bg-blue-500/20 text-cyan-300 border border-cyan-500/30">
                          Official Merchant QR
                        </span>

                        <div>
                          <h3 className="text-lg font-black tracking-tight">{BUSINESS_UPI.name}</h3>
                          <p className="text-xs text-slate-300 mt-0.5">Authorized Sartorial Atelier Desk</p>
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
                            {formatCurrency(displayAmount)}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-400">
                          Scan with Google Pay, PhonePe, Paytm, BHIM, Cred, or any Banking UPI App.
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-3xl shadow-2xl flex flex-col items-center justify-center shrink-0">
                        <img
                          src={qrCodeUrl}
                          alt="Business UPI QR Code"
                          className="w-48 h-48 sm:w-56 sm:h-56 object-contain"
                        />
                        <div className="text-center pt-2">
                          <span className="text-[11px] font-bold text-slate-800 block">Scan to Pay {formatCurrency(displayAmount)}</span>
                          <span className="text-[10px] text-slate-400 font-mono">Instant Verification</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-5">
                      <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                        <span>Confirm Your Payment & Share Proof with Admin</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                {/* IF OPTION 3: Cash on Delivery Information Card */}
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
                          {formatCurrency(displayAmount)}
                        </span>
                      </div>
                      <p className="text-slate-600">• Please keep exact cash ready at the time of delivery.</p>
                      <p className="text-slate-600">• Our delivery partner will hand over your sealed garment parcel upon cash receipt.</p>
                      <p className="text-emerald-700 font-semibold">
                        • Your order is directly confirmed and queued for immediate atelier dispatch.
                      </p>
                    </div>
                  </div>
                )}

                {/* Delivery Notes */}
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1">
                    Order Notes / Tailoring & Delivery Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    {...register('notes')}
                    placeholder="e.g. Call before delivery, include suit garment bag"
                    className="input-field"
                  />
                </div>

                {/* Final Submit Button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-stone-500 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      {selectedMethod === 'RAZORPAY'
                        ? 'Instant gateway verification & automatic order confirmation.'
                        : selectedMethod === 'COD'
                        ? 'Order will be confirmed and processed for immediate courier dispatch.'
                        : 'Atelier admin will verify payment proof and dispatch order.'}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary py-3.5 px-8 text-sm font-bold shadow-xl w-full sm:w-auto"
                  >
                    {isSubmitting ? (
                      <span>{selectedMethod === 'RAZORPAY' ? 'Opening Razorpay...' : 'Placing Order...'}</span>
                    ) : selectedMethod === 'RAZORPAY' ? (
                      <span>Pay Securely with Razorpay ({formatCurrency(displayAmount)})</span>
                    ) : selectedMethod === 'COD' ? (
                      <span>Confirm Cash on Delivery Order ({formatCurrency(displayAmount)})</span>
                    ) : (
                      <span>Confirm & Place Order ({formatCurrency(displayAmount)})</span>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Order Items & Pricing Summary (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm space-y-5 sticky top-28">
              <h3 className="font-black text-stone-900 text-base font-serif">Garment Itemization</h3>

              <div className="max-h-60 overflow-y-auto divide-y divide-stone-100 pr-1">
                {cart.items.map((it) => (
                  <div key={it.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <img
                        src={it.product?.primaryImage || it.product?.thumbnail || (typeof it.product?.images?.[0] === 'string' ? it.product?.images[0] : it.product?.images?.[0]?.imageUrl)}
                        alt=""
                        className="w-10 h-12 object-cover rounded-xl bg-stone-50 border border-stone-100 shrink-0"
                      />
                      <div className="truncate">
                        <p className="font-bold text-stone-900 truncate">{it.product?.name || it.product?.title}</p>
                        <span className="text-[11px] text-stone-400">Qty: {it.quantity}</span>
                      </div>
                    </div>
                    <span className="font-bold text-stone-800 shrink-0">
                      {formatCurrency((it.unitPrice || it.product?.sellingPrice || 0) * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-stone-100 space-y-2 text-xs">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-stone-900">{formatCurrency(cart.subtotal)}</span>
                </div>

                {cart.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Privilege Discount</span>
                    <span className="font-semibold">-{formatCurrency(cart.discount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-stone-600">
                  <span>White-Glove Shipping</span>
                  <span className="font-semibold text-emerald-600 uppercase">
                    {cart.shippingFee === 0 ? 'FREE' : formatCurrency(cart.shippingFee)}
                  </span>
                </div>

                <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-stone-900">Total Payable</span>
                  <span className="text-xl font-black text-stone-900">
                    {formatCurrency(displayAmount)}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 space-y-2 text-[11px] text-stone-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>100% Authentic Sartorial Craftsmanship</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Air Express Garment Carrier with Live Tracking</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

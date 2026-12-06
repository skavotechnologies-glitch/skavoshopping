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
  ArrowRight,
  ArrowLeft,
  MapPin,
  Clock,
  Banknote,
  CreditCard,
  Lock,
  CheckCircle2,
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
  paymentMethod: z.enum(['RAZORPAY', 'COD']).default('RAZORPAY'),
  notes: z.string().optional(),
});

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

  const [currentStep, setCurrentStep] = useState(1); // 1 = Delivery Address, 2 = Payment Method
  const [selectedMethod, setSelectedMethod] = useState('RAZORPAY'); // 'RAZORPAY' | 'COD'
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      notes: '',
    },
  });

  useEffect(() => {
    setValue('paymentMethod', selectedMethod);
  }, [selectedMethod, setValue]);

  useEffect(() => {
    if (user) {
      if (user.fullName) setValue('fullName', user.fullName);
      if (user.email) setValue('email', user.email);
      if (user.phone) setValue('phone', user.phone);

      customerApi.getAddresses().then((addrs) => {
        if (addrs && addrs.length > 0) {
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

  useEffect(() => {
    if ((!cart?.items || cart.items.length === 0) && !pendingRazorpayOrder) {
      navigate('/cart');
    }
  }, [cart, pendingRazorpayOrder, navigate]);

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
    } catch {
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
        color: '#FACC15',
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
      transactionId: isRazorpay ? 'RAZORPAY-PENDING' : 'COD-PAY-ON-DELIVERY',
      paymentProof: isRazorpay ? `RAZORPAY_CHECKOUT:${RAZORPAY_FALLBACK_KEY}` : 'CASH_ON_DELIVERY',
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
      toast.success('Cash on Delivery Order confirmed! Express garment dispatch in progress.');
      navigate(`/order-success/${placedOrder.orderNumber || placedOrder.id}`);
    } catch (err) {
      console.error('Order creation error', err);
      toast.error(err.message || 'Failed to submit order. Please check details and retry.');
      setIsSubmitting(false);
    }
  };

  const displayAmount = pendingRazorpayOrder?.totalAmount ?? pendingRazorpayOrder?.totalPayable ?? cart.totalPayable;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight font-serif">
          Atelier Checkout &amp; <span className="text-yellow-400">Payment</span>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Complete your delivery address and pay via Razorpay Online or Cash on Delivery.
        </p>

        {/* 2-Step Stepper */}
        <div className="flex items-center gap-3 mt-6">
          <div
            onClick={() => !pendingRazorpayOrder && setCurrentStep(1)}
            className={`flex items-center gap-2 cursor-pointer text-xs font-bold ${
              currentStep === 1 ? 'text-yellow-400' : 'text-zinc-400'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                currentStep === 1
                  ? 'bg-yellow-400 text-black'
                  : 'bg-emerald-500 text-black'
              }`}
            >
              1
            </span>
            <span>Delivery Address</span>
          </div>

          <div className="w-10 h-0.5 bg-zinc-700" />

          <div
            className={`flex items-center gap-2 text-xs font-bold ${
              currentStep === 2 ? 'text-yellow-400' : 'text-zinc-500'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                currentStep === 2
                  ? 'bg-yellow-400 text-black'
                  : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              2
            </span>
            <span>Payment (Razorpay Online / Cash on Delivery)</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(handleFinalOrderSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* STEP 1: Delivery Address */}
            {currentStep === 1 && (
              <div className="bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-800 shadow-xl space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-yellow-400 text-black flex items-center justify-center font-bold">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-bold text-white text-base">Delivery Address</h2>
                      <p className="text-xs text-zinc-400">Where should we dispatch your bespoke menswear?</p>
                    </div>
                  </div>

                  {!isAuthenticated && (
                    <span className="text-[11px] bg-zinc-800 text-yellow-400 border border-yellow-400/30 font-semibold px-2.5 py-1 rounded-full">
                      Guest Checkout
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      {...register('fullName')}
                      placeholder="e.g. Arjun Verma"
                      className="input-field"
                    />
                    {errors.fullName && <p className="text-xs text-rose-400 mt-1">{errors.fullName.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="arjun@example.com"
                      className="input-field"
                    />
                    {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Phone Number *</label>
                    <input
                      type="tel"
                      {...register('phone')}
                      placeholder="+91 98765 43210"
                      className="input-field"
                    />
                    {errors.phone && <p className="text-xs text-rose-400 mt-1">{errors.phone.message}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Street Address &amp; Landmark *</label>
                    <input
                      type="text"
                      {...register('street')}
                      placeholder="Flat / House No., Residence Name, Street, Landmark"
                      className="input-field"
                    />
                    {errors.street && <p className="text-xs text-rose-400 mt-1">{errors.street.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">City *</label>
                    <input
                      type="text"
                      {...register('city')}
                      className="input-field"
                    />
                    {errors.city && <p className="text-xs text-rose-400 mt-1">{errors.city.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">State *</label>
                    <input
                      type="text"
                      {...register('state')}
                      className="input-field"
                    />
                    {errors.state && <p className="text-xs text-rose-400 mt-1">{errors.state.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Postal Code (PIN) *</label>
                    <input
                      type="text"
                      maxLength={6}
                      {...register('postalCode')}
                      placeholder="6-digit PIN code"
                      className="input-field font-mono"
                    />
                    {errors.postalCode && <p className="text-xs text-rose-400 mt-1">{errors.postalCode.message}</p>}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">Country</label>
                    <input
                      type="text"
                      disabled
                      value="India"
                      className="input-field opacity-60 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextToPayment}
                    className="btn-primary py-3.5 px-8 text-sm font-black"
                  >
                    <span>Proceed to Select Payment</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Payment Method Selection (Razorpay Online vs Cash on Delivery) */}
            {currentStep === 2 && (
              <div className="bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-800 shadow-xl space-y-8">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                  <div>
                    <h2 className="font-bold text-white text-base">Select Payment Method</h2>
                    <p className="text-xs text-zinc-400">
                      Choose instant Razorpay Online Payment or Cash on Delivery (COD)
                    </p>
                  </div>

                  {!pendingRazorpayOrder && (
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-yellow-400 hover:text-yellow-300"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Edit Address</span>
                    </button>
                  )}
                </div>

                {pendingRazorpayOrder && (
                  <div className="p-4 rounded-2xl bg-yellow-400/10 border border-yellow-400/40 flex items-center justify-between gap-3">
                    <div className="text-xs text-yellow-200">
                      <span className="font-bold block text-yellow-400">Order #{pendingRazorpayOrder.orderNumber || pendingRazorpayOrder.id} Reserved</span>
                      <span>Complete your Razorpay payment below to confirm immediate dispatch.</span>
                    </div>
                    <span className="font-mono font-black text-sm text-yellow-400 shrink-0">
                      {formatCurrency(displayAmount)}
                    </span>
                  </div>
                )}

                {/* 2 Payment Options: Online Razorpay & Cash on Delivery */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Option 1: Online Payment (Razorpay) */}
                  <div
                    onClick={() => setSelectedMethod('RAZORPAY')}
                    className={`cursor-pointer p-5 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${
                      selectedMethod === 'RAZORPAY'
                        ? 'border-yellow-400 bg-black shadow-lg shadow-yellow-400/15'
                        : 'border-zinc-800 hover:border-zinc-600 bg-zinc-950'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        selectedMethod === 'RAZORPAY'
                          ? 'bg-yellow-400 text-black'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white text-sm">Online Pay (Razorpay)</span>
                        <span className="text-[10px] bg-yellow-400 text-black font-black px-2 py-0.5 rounded-full">
                          Instant
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        Cards, UPI / QR (GPay, PhonePe), NetBanking &amp; Wallets.
                      </p>
                    </div>
                  </div>

                  {/* Option 2: Cash on Delivery */}
                  <div
                    onClick={() => !pendingRazorpayOrder && setSelectedMethod('COD')}
                    className={`p-5 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${
                      pendingRazorpayOrder ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${
                      selectedMethod === 'COD'
                        ? 'border-yellow-400 bg-black shadow-lg shadow-yellow-400/15'
                        : 'border-zinc-800 hover:border-zinc-600 bg-zinc-950'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        selectedMethod === 'COD'
                          ? 'bg-yellow-400 text-black'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white text-sm">Cash on Delivery (COD)</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full">
                          Pay at Doorstep
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        Pay in cash when your white-glove garment parcel arrives.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Razorpay Details Panel */}
                {selectedMethod === 'RAZORPAY' && (
                  <div className="p-6 rounded-3xl bg-black text-white shadow-xl space-y-5 border border-yellow-400/35">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-yellow-400 text-black">
                          <Lock className="w-3 h-3" />
                          Razorpay 256-Bit Secured Gateway
                        </span>
                        <h3 className="text-lg font-bold tracking-tight pt-1">
                          Pay Securely Online via Razorpay
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Supports Credit/Debit Cards, UPI Apps, NetBanking &amp; Wallets with instant confirmation.
                        </p>
                      </div>

                      <div className="bg-zinc-900 px-4 py-3 rounded-2xl border border-yellow-400/30 text-right shrink-0">
                        <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">Amount Payable</span>
                        <span className="text-2xl font-black text-yellow-400">{formatCurrency(displayAmount)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
                        <span className="font-bold text-yellow-400 block">UPI / QR</span>
                        <span className="text-zinc-400">GPay, PhonePe, Paytm</span>
                      </div>
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
                        <span className="font-bold text-yellow-400 block">Cards</span>
                        <span className="text-zinc-400">Visa, Mastercard, RuPay</span>
                      </div>
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
                        <span className="font-bold text-yellow-400 block">NetBanking</span>
                        <span className="text-zinc-400">All Major Banks</span>
                      </div>
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3">
                        <span className="font-bold text-yellow-400 block">Razorpay ID</span>
                        <span className="text-zinc-200 font-mono text-[10px]">{RAZORPAY_FALLBACK_KEY}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cash on Delivery Details Panel */}
                {selectedMethod === 'COD' && (
                  <div className="p-6 rounded-3xl bg-black border border-yellow-400/35 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-yellow-400 text-black flex items-center justify-center shadow-sm">
                        <Banknote className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-sm">Cash on Delivery Selected</h3>
                        <p className="text-xs text-zinc-400">Zero advance payment required</p>
                      </div>
                    </div>

                    <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 space-y-2 text-xs">
                      <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
                        <span className="text-zinc-400">Total Cash Due at Delivery:</span>
                        <span className="font-black text-yellow-400 text-base">
                          {formatCurrency(displayAmount)}
                        </span>
                      </div>
                      <p className="text-zinc-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                        Please keep exact cash ready at the time of delivery.
                      </p>
                      <p className="text-zinc-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                        Order is confirmed immediately and queued for atelier dispatch.
                      </p>
                    </div>
                  </div>
                )}

                {/* Delivery Notes */}
                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                    Order Notes / Tailoring &amp; Delivery Instructions (Optional)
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
                  <div className="text-xs text-zinc-400 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-400 shrink-0" />
                    <span>
                      {selectedMethod === 'RAZORPAY'
                        ? 'Instant Razorpay gateway verification & order confirmation.'
                        : 'Order confirmed immediately for doorstep Cash on Delivery.'}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary py-3.5 px-8 text-sm font-black shadow-xl w-full sm:w-auto"
                  >
                    {isSubmitting ? (
                      <span>{selectedMethod === 'RAZORPAY' ? 'Opening Razorpay...' : 'Placing Order...'}</span>
                    ) : selectedMethod === 'RAZORPAY' ? (
                      <span>Pay Online with Razorpay ({formatCurrency(displayAmount)})</span>
                    ) : (
                      <span>Confirm Cash on Delivery ({formatCurrency(displayAmount)})</span>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 shadow-xl space-y-5 sticky top-28">
              <h3 className="font-black text-white text-base font-serif">Garment Itemization</h3>

              <div className="max-h-60 overflow-y-auto divide-y divide-zinc-800 pr-1">
                {cart.items.map((it) => (
                  <div key={it.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <img
                        src={it.product?.primaryImage || it.product?.thumbnail || (typeof it.product?.images?.[0] === 'string' ? it.product?.images[0] : it.product?.images?.[0]?.imageUrl)}
                        alt=""
                        className="w-10 h-12 object-cover rounded-xl bg-zinc-950 border border-zinc-800 shrink-0"
                      />
                      <div className="truncate">
                        <p className="font-bold text-white truncate">{it.product?.name || it.product?.title}</p>
                        <span className="text-[11px] text-zinc-400">Qty: {it.quantity}</span>
                      </div>
                    </div>
                    <span className="font-bold text-yellow-400 shrink-0">
                      {formatCurrency((it.unitPrice || it.product?.sellingPrice || 0) * it.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-zinc-800 space-y-2 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span className="font-semibold text-white">{formatCurrency(cart.subtotal)}</span>
                </div>

                {cart.discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Privilege Discount</span>
                    <span className="font-semibold">-{formatCurrency(cart.discount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-zinc-400">
                  <span>White-Glove Shipping</span>
                  <span className="font-bold text-yellow-400 uppercase">
                    {cart.shippingFee === 0 ? 'FREE' : formatCurrency(cart.shippingFee)}
                  </span>
                </div>

                <div className="pt-3 border-t border-zinc-800 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-white">Total Payable</span>
                  <span className="text-xl font-black text-yellow-400">
                    {formatCurrency(displayAmount)}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 space-y-2 text-[11px] text-zinc-400">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-yellow-400 shrink-0" />
                  <span>100% Authentic Sartorial Craftsmanship</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-yellow-400 shrink-0" />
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

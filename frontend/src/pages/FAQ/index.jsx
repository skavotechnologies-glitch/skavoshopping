import React, { useState } from 'react';
import { ChevronDown, HelpCircle, ShieldCheck, Truck, CreditCard, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

const FAQS = [
  {
    category: 'Orders & Express Shipping',
    icon: Truck,
    questions: [
      {
        q: 'How long does delivery take across India?',
        a: 'Orders placed before 4:00 PM are processed the same business day. Metro areas typically receive express next-day air delivery (24-48 hours), while tier-2 and tier-3 cities receive delivery within 3-4 days via BlueDart Air.',
      },
      {
        q: 'How can I track my shipment?',
        a: 'Once an order is confirmed, you will receive an SMS and email containing your live tracking number (AWB). You can also click "Track Parcel" in your My Orders section anytime to view satellite courier updates.',
      },
      {
        q: 'Is shipping free for all orders?',
        a: 'Yes, orders with a value over ₹1,999 qualify for complimentary white-glove express garment-bag dispatch. Orders below ₹1,999 carry a flat ₹99 nominal delivery charge.',
      },
    ],
  },
  {
    category: 'Payments & No-Cost EMI',
    icon: CreditCard,
    questions: [
      {
        q: 'Which payment methods are supported on TECHNOVA?',
        a: 'We accept Razorpay online payments (UPI through Google Pay, PhonePe, Paytm, all major Credit/Debit Cards, NetBanking) as well as Cash on Delivery (COD) for eligible pincodes.',
      },
      {
        q: 'How does No-Cost EMI work?',
        a: 'Select Credit Card EMI at Razorpay checkout. The interest charged by your bank is discounted directly from your product subtotal at checkout.',
      },
      {
        q: 'Is online transaction data secure?',
        a: 'Absolutely. TECHNOVA uses 256-bit bank-grade SSL encryption and HMAC SHA-256 backend signature verification. We never store CVVs or credit card numbers on our servers.',
      },
    ],
  },
  {
    category: 'Warranty & Authenticity',
    icon: ShieldCheck,
    questions: [
      {
        q: 'Are all devices authentic and factory sealed?',
        a: 'Yes, 100%. We are direct authorized retail partners of Apple, Samsung, Sony, Dell, Bose, and Asus. All devices come in sealed factory retail packaging with serialized authenticity labels.',
      },
      {
        q: 'How do I claim manufacturer warranty?',
        a: 'Your digital tax invoice from TECHNOVA serves as legal proof of purchase. You can walk into any official brand service center nationwide for warranty service.',
      },
    ],
  },
  {
    category: 'Returns & Replacements',
    icon: RefreshCw,
    questions: [
      {
        q: 'What is your replacement policy?',
        a: 'We offer an 7-day hassle-free doorstep replacement for any hardware defects, shipping damages, or dead-on-arrival equipment. Replacement devices are dispatched immediately after verification.',
      },
    ],
  },
];

export default function FAQPage() {
  const [openItems, setOpenItems] = useState({ '0-0': true });

  const toggle = (id) => {
    setOpenItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="text-center max-w-xl mx-auto">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
          FREQUENTLY ASKED QUESTIONS
        </span>
        <h1 className="text-3xl font-black text-slate-900 mt-1">Help & Knowledge Base</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-2">
          Find instant answers regarding product authenticity, express deliveries, payments, and warranties.
        </p>
      </div>

      <div className="space-y-8">
        {FAQS.map((cat, catIdx) => {
          const Icon = cat.icon;
          return (
            <div key={catIdx} className="space-y-4">
              <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base pb-2 border-b border-slate-200">
                <Icon className="w-5 h-5 text-blue-600" />
                <h3>{cat.category}</h3>
              </div>

              <div className="space-y-3">
                {cat.questions.map((q, qIdx) => {
                  const key = `${catIdx}-${qIdx}`;
                  const isOpen = openItems[key];
                  return (
                    <div
                      key={qIdx}
                      className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm"
                    >
                      <button
                        onClick={() => toggle(key)}
                        className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-800 hover:text-blue-600 transition-colors"
                      >
                        <span>{q.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
                            isOpen ? 'rotate-180 text-blue-600' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {q.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-6 rounded-3xl bg-blue-50 border border-blue-200 text-center space-y-2">
        <h4 className="font-bold text-blue-900 text-sm">Still have questions?</h4>
        <p className="text-xs text-blue-700">Our customer engineering desk is available 6 days a week.</p>
        <div className="pt-2">
          <Link to="/contact" className="btn-primary text-xs py-2 px-5 font-semibold">
            Contact Support Desk
          </Link>
        </div>
      </div>
    </div>
  );
}


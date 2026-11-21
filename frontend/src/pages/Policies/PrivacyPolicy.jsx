import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
          SECURITY & TRUST
        </span>
        <h1 className="text-3xl font-black text-slate-900 mt-1">Privacy Policy</h1>
        <p className="text-xs text-slate-500 mt-1">Last revised: November 2026</p>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6 text-xs text-slate-600 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">1. Information We Collect</h2>
          <p>
            When you interact with TECHNOVA, we collect information required to fulfill your orders, including your name, email address, physical delivery address, and contact telephone number. For guests, we retain local browser cart identifiers to preserve shopping selections.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">2. Payment Security & Encryption</h2>
          <p>
            Payment transactions are processed through PCI-DSS Level 1 certified gateways (Razorpay). TECHNOVA never views, accesses, or stores full credit card numbers or CVV codes on our servers. All API communications operate under TLS 1.3 encryption.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">3. Non-Disclosure & Data Protection</h2>
          <p>
            We do not sell, rent, or trade your personal information to third-party marketing companies. Data is shared only with verified logistics partners (for parcel delivery) and authentication authorities as required by Indian law.
          </p>
        </section>
      </div>
    </div>
  );
}


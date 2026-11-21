import React from 'react';

export default function TermsPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
          LEGAL AGREEMENT
        </span>
        <h1 className="text-3xl font-black text-slate-900 mt-1">Terms & Conditions of Service</h1>
        <p className="text-xs text-slate-500 mt-1">Last revised: November 2026</p>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6 text-xs text-slate-600 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">1. Acceptance of Terms</h2>
          <p>
            By accessing or placing an order through the TECHNOVA website, you agree to be bound by these Terms and Conditions and our Privacy Policy.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">2. Product Pricing & Specifications</h2>
          <p>
            All listed prices are in Indian Rupees (INR) and are inclusive of Goods and Services Tax (GST). TECHNOVA strives for exact technical accuracy, though manufacturer hardware revisions and specifications may evolve.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">3. Electronic Contract & Invoicing</h2>
          <p>
            An order placed by a customer constitutes an offer to purchase. An order is confirmed once the backend order management engine verifies payment authorization or assigns COD status. Tax invoices are delivered electronically.
          </p>
        </section>
      </div>
    </div>
  );
}


import React from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function ReturnPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
          CUSTOMER SATISFACTION
        </span>
        <h1 className="text-3xl font-black text-slate-900 mt-1">Return & Replacement Policy</h1>
        <p className="text-xs text-slate-500 mt-1">Last revised: November 2026</p>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6 text-xs text-slate-600 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">1. 7-Day Doorstep Replacement Guarantee</h2>
          <p>
            We provide a 7-day replacement window from the date of physical delivery for any hardware item received in a damaged, defective, or non-functional state (Dead on Arrival).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">2. Replacement Conditions</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Device must include the original manufacturer retail box with all inner trays and documentation.</li>
            <li>All original accessories (chargers, braided cables, ear tips, adapters) must be returned intact.</li>
            <li>The serial number (IMEI/SN) on the hardware must match our digital dispatch invoice.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">3. Process for Initiating Replacement</h2>
          <p>
            To initiate a replacement, navigate to your My Orders dashboard and select "Request Replacement", or contact our customer support desk at support@technova.com with unboxing photos or videos. A reverse pickup will be arranged within 24 hours.
          </p>
        </section>
      </div>
    </div>
  );
}


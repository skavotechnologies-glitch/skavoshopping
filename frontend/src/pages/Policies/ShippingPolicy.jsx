import React from 'react';
import { Truck, ShieldCheck, Clock, MapPin } from 'lucide-react';

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
          LOGISTICS & FULFILLMENT
        </span>
        <h1 className="text-3xl font-black text-slate-900 mt-1">Shipping & Delivery Policy</h1>
        <p className="text-xs text-slate-500 mt-1">Last revised: November 2026</p>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6 text-xs text-slate-600 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">1. Express Air Logistics Partners</h2>
          <p>
            TECHNOVA fulfills customer deliveries via dedicated air-courier contracts with BlueDart Express, Delhivery Air, and DTDC Premium. All packages undergo automated weight auditing and serialized barcoding before dispatch.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">2. Dispatch Timelines</h2>
          <p>
            Orders confirmed prior to 4:00 PM IST Monday through Saturday are dispatched the same day from our Central Automated Fulfillment Center in Bengaluru. Orders received on Sundays or National Holidays are dispatched the next business morning.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">3. Shipping Fees & Free Tier</h2>
          <p>
            All retail hardware purchases totaling ₹1,999 or greater qualify for 100% Free Express Delivery across India. Standard orders below ₹1,999 will incur a flat ₹99 packaging and courier tariff.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900">4. OTP Verification at Handover</h2>
          <p>
            To eliminate package theft and ensure the right person receives high-value electronics (such as iPhones and MacBooks), a secure 6-digit One-Time Password (OTP) is sent to your registered mobile number upon dispatch. The courier agent will verify this code prior to handing over the parcel.
          </p>
        </section>
      </div>
    </div>
  );
}


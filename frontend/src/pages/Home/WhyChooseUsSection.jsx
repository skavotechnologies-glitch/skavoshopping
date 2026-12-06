import React from 'react';
import { Scissors, Crown, RefreshCw, Truck } from 'lucide-react';

const FEATURES = [
  {
    icon: Scissors,
    title: 'Artisanal Tailoring & Perfect Fit',
    description: 'Precision cut patterns, hand-finished lapels, and tailored silhouettes crafted for modern proportions.',
  },
  {
    icon: Crown,
    title: '100% Fine Natural Fibers',
    description: 'Sourced from legendary mills: Australian Merino wool, Normandy linen, and long-staple Supima cotton.',
  },
  {
    icon: Truck,
    title: 'Garment-Bag White Glove Delivery',
    description: 'Delivered in luxury breathable garment bags with bespoke wooden hangers ready for your wardrobe.',
  },
  {
    icon: RefreshCw,
    title: '7-Day Try at Home & Free Alterations',
    description: 'Try in the comfort of your home. Complimentary doorstep alteration pickup if sizing adjustments are needed.',
  },
];

export default function WhyChooseUsSection() {
  return (
    <section className="bg-black text-white py-16 my-12 border-y border-yellow-400/25 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/5 via-transparent to-yellow-400/5 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-yellow-400 uppercase tracking-widest">
            THE ATELIER STANDARD
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-black text-white mt-1">
            Engineered for the Sartorial Connoisseur
          </h2>
          <p className="text-sm text-zinc-400 mt-2">
            Where classical European tailoring meets bold contemporary Yellow &amp; Black elegance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-zinc-900/90 rounded-3xl p-6 border border-zinc-800 hover:border-yellow-400/70 hover:bg-zinc-900 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-black flex items-center justify-center mb-5 shadow-md shadow-yellow-400/20">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-white text-base mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

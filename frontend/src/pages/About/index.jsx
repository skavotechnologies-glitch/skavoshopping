import React from 'react';
import { Crown, ShieldCheck, Award, Users, Scissors, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950/60 text-white p-6 sm:p-16 border border-stone-800 shadow-2xl">
        <div className="max-w-2xl space-y-4">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
            THE AURELIUS SARTORIAL NARRATIVE
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-white leading-tight">
            The Art of Modern Sartorial Excellence
          </h1>
          <p className="text-sm sm:text-base text-stone-300 leading-relaxed font-normal">
            AURELIUS SARTORIAL was founded with a singular conviction: discerning gentlemen deserve handcrafted tailoring, 100% fine natural fibers, and bespoke cuts delivered with white-glove doorstep fit service.
          </p>
        </div>
      </div>

      {/* Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
            <Crown className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-stone-900">Prestigious Heritage Mills</h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            Every fabric in our collections originates directly from world-renowned weaving mills in Biella Italy, Normandy France, and Australia, featuring authentic mill certifications.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-900 flex items-center justify-center border border-stone-200">
            <Scissors className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-stone-900">Bespoke Fit Guarantee</h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            We believe an exquisite garment must fit flawlessly. If any piece requires minor waist or sleeve adjustments, our master tailors provide complimentary alterations.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
            <Truck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-stone-900">Garment-Bag Delivery</h3>
          <p className="text-xs text-stone-600 leading-relaxed">
            All blazers, suits, and outerwear arrive in breathable tailored dust bags with bespoke wooden contour hangers, ready for your wardrobe.
          </p>
        </div>
      </div>

      {/* Experience Center Callout */}
      <div className="bg-stone-950 text-white rounded-3xl p-6 sm:p-12 border border-stone-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8">
        <div className="space-y-2">
          <h2 className="text-2xl font-serif font-black text-white">Visit our Atelier Flagship</h2>
          <p className="text-xs text-stone-400 max-w-xl">
            Experience bespoke measuring, personal styling consultations, and custom fabric drape trials at our Indiranagar Flagship, Bengaluru.
          </p>
        </div>
        <Link to="/contact" className="btn-accent py-3 px-6 text-xs font-bold shrink-0">
          Book Stylist Consultation
        </Link>
      </div>
    </div>
  );
}


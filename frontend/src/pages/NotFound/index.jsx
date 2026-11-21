import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ArrowLeft, Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-stone-100 text-stone-900 flex items-center justify-center mx-auto border border-stone-200 shadow-sm">
          <span className="font-serif font-black text-2xl text-amber-700">TA</span>
        </div>

        <div className="space-y-2">
          <span className="text-4xl sm:text-6xl font-serif font-black text-stone-900 tracking-tight">404</span>
          <h1 className="text-xl font-serif font-bold text-stone-800">Page Not Found</h1>
          <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
            The collection or garment page you are seeking may have been archived or relocated.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to="/" className="w-full sm:w-auto btn-primary py-2.5 px-5 text-xs font-semibold">
            <Home className="w-4 h-4" />
            <span>Return to Home</span>
          </Link>
          <Link to="/shop" className="w-full sm:w-auto btn-secondary py-2.5 px-5 text-xs font-semibold">
            <Search className="w-4 h-4" />
            <span>Browse Catalog</span>
          </Link>
        </div>
      </div>
    </div>
  );
}


import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm animate-pulse flex flex-col justify-between">
      <div>
        <div className="w-full aspect-square bg-slate-200/70 rounded-2xl mb-4" />
        <div className="w-16 h-4 bg-slate-200 rounded-md mb-2" />
        <div className="w-full h-5 bg-slate-200 rounded-md mb-2" />
        <div className="w-3/4 h-4 bg-slate-200 rounded-md mb-3" />
        <div className="w-24 h-4 bg-slate-200 rounded-md mb-4" />
      </div>
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <div className="w-20 h-6 bg-slate-200 rounded-md" />
        <div className="w-10 h-10 bg-slate-200 rounded-xl" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {[...Array(count)].map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
      <div className="space-y-4">
        <div className="w-full aspect-square bg-slate-200 rounded-3xl" />
        <div className="flex gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-20 h-20 bg-slate-200 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="space-y-6">
        <div className="w-28 h-6 bg-slate-200 rounded-full" />
        <div className="w-3/4 h-10 bg-slate-200 rounded-xl" />
        <div className="w-40 h-5 bg-slate-200 rounded-md" />
        <div className="w-36 h-9 bg-slate-200 rounded-xl" />
        <div className="w-full h-24 bg-slate-200 rounded-xl" />
        <div className="flex gap-4">
          <div className="flex-1 h-12 bg-slate-200 rounded-xl" />
          <div className="flex-1 h-12 bg-slate-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
}


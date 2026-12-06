import React, { useState } from 'react';
import { Filter, X, RotateCcw, Check, Star } from 'lucide-react';

export default function ProductFilterSidebar({
  categories = [],
  brands = [],
  selectedCategory = 'all',
  selectedBrands = [],
  minPrice = '',
  maxPrice = '',
  selectedRating = '',
  inStockOnly = false,
  onCategoryChange,
  onBrandToggle,
  onPriceChange,
  onRatingChange,
  onInStockToggle,
  onResetFilters,
  totalResults = 0,
  isMobileDrawer = false,
  onCloseMobileDrawer,
}) {
  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  const handlePriceApply = (e) => {
    e.preventDefault();
    onPriceChange(localMin, localMax);
  };

  const content = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-yellow-200">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-yellow-600" />
          <h3 className="font-bold text-zinc-950 text-base">Filters</h3>
        </div>
        <button
          onClick={onResetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-zinc-950 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset All</span>
        </button>
      </div>

      {/* Categories */}
      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-zinc-950">
          Categories
        </h4>
        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
          <button
            onClick={() => onCategoryChange('all')}
            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
              selectedCategory === 'all'
                ? 'bg-zinc-950 text-yellow-400 font-bold shadow-sm'
                : 'text-zinc-700 hover:bg-yellow-50'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onCategoryChange(cat.slug)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
                selectedCategory === cat.slug
                  ? 'bg-zinc-950 text-yellow-400 font-bold shadow-sm'
                  : 'text-zinc-700 hover:bg-yellow-50'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  selectedCategory === cat.slug ? 'bg-yellow-400 text-black' : 'bg-yellow-100 text-zinc-700'
                }`}
              >
                {cat.productCount || 10}+
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-3 pt-4 border-t border-yellow-100">
        <h4 className="text-xs font-black uppercase tracking-wider text-zinc-950">
          Brands
        </h4>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {brands.map((brand) => {
            const isChecked = selectedBrands.includes(brand.slug);
            return (
              <label
                key={brand.id}
                className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-yellow-50 cursor-pointer text-xs text-zinc-800"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onBrandToggle(brand.slug)}
                  className="w-4 h-4 rounded accent-yellow-500 border-zinc-300"
                />
                <span className="font-medium truncate">{brand.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-3 pt-4 border-t border-yellow-100">
        <h4 className="text-xs font-black uppercase tracking-wider text-zinc-950">
          Price Range (₹)
        </h4>
        <form onSubmit={handlePriceApply} className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={localMin}
              onChange={(e) => setLocalMin(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-yellow-50/40 text-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-yellow-500"
            />
            <span className="text-zinc-500 text-xs">to</span>
            <input
              type="number"
              placeholder="Max"
              value={localMax}
              onChange={(e) => setLocalMax(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-yellow-50/40 text-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-yellow-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-zinc-950 hover:bg-yellow-400 text-yellow-400 hover:text-black rounded-lg text-xs font-bold transition-colors"
          >
            Apply Price
          </button>
        </form>
      </div>

      {/* Customer Rating Filter */}
      <div className="space-y-3 pt-4 border-t border-yellow-100">
        <h4 className="text-xs font-black uppercase tracking-wider text-zinc-950">
          Customer Rating
        </h4>
        <div className="space-y-1">
          {[4, 3, 2].map((r) => (
            <button
              key={r}
              onClick={() => onRatingChange(selectedRating === String(r) ? '' : String(r))}
              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                selectedRating === String(r)
                  ? 'bg-yellow-100 text-zinc-950 border border-yellow-400'
                  : 'text-zinc-700 hover:bg-yellow-50'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <div className="flex text-yellow-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < r ? 'fill-yellow-400 text-yellow-500' : 'text-zinc-300'
                      }`}
                    />
                  ))}
                </div>
                <span>&amp; Up</span>
              </div>
              {selectedRating === String(r) && <Check className="w-3.5 h-3.5 text-zinc-950" />}
            </button>
          ))}
        </div>
      </div>

      {/* In-Stock Filter */}
      <div className="pt-4 border-t border-yellow-100">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockToggle(e.target.checked)}
            className="w-4 h-4 rounded accent-yellow-500 border-zinc-300"
          />
          <span className="text-xs font-semibold text-zinc-800">
            Exclude Out of Stock
          </span>
        </label>
      </div>
    </div>
  );

  if (isMobileDrawer) {
    return (
      <div className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-sm lg:hidden">
        <div className="relative w-full max-w-xs bg-white h-full p-6 shadow-2xl border-r border-yellow-200 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-yellow-100">
              <h3 className="font-bold text-zinc-950">Filters</h3>
              <button
                onClick={onCloseMobileDrawer}
                className="p-1 rounded-lg text-zinc-500 hover:text-zinc-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {content}
          </div>

          <div className="pt-6 border-t border-yellow-100 mt-6">
            <button
              onClick={onCloseMobileDrawer}
              className="w-full btn-primary py-2.5 text-sm"
            >
              View {totalResults} Results
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <aside aria-label="Product catalog filters" className="bg-white rounded-3xl p-6 border border-yellow-200 shadow-sm sticky top-28 hidden lg:block">
      {content}
    </aside>
  );
}

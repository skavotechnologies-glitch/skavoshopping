import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productApi, categoryApi, brandApi } from '../../services/api';
import ProductCard from '../../components/products/ProductCard';
import QuickViewModal from '../../components/products/QuickViewModal';
import ProductFilterSidebar from '../../components/products/ProductFilterSidebar';
import { ProductCardSkeleton } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import {
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Search,
  X,
} from 'lucide-react';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL Query State
  const searchQuery = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || 'all';
  const brandParam = searchParams.getAll('brand');
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';
  const ratingParam = searchParams.get('rating') || '';
  const inStockParam = searchParams.get('inStock') === 'true';
  const sortParam = searchParams.get('sort') || 'createdAt,desc';
  const pageParam = parseInt(searchParams.get('page') || '0', 10);

  // Component Data State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [pageMeta, setPageMeta] = useState({
    totalElements: 0,
    totalPages: 1,
    number: 0,
    size: 12,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Fetch Categories & Brands once
  useEffect(() => {
    categoryApi.getCategories().then((c) => {
      const list = Array.isArray(c) ? c : (Array.isArray(c?.content) ? c.content : []);
      setCategories(list);
    });
    brandApi.getBrands().then((b) => {
      const list = Array.isArray(b) ? b : (Array.isArray(b?.content) ? b.content : []);
      setBrands(list);
    });
  }, []);

  // Fetch Products whenever searchParams change
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const apiParams = {
      page: pageParam,
      size: 12,
      sort: sortParam,
      search: searchQuery || undefined,
      category: categoryParam !== 'all' ? categoryParam : undefined,
      brand: brandParam.length > 0 ? brandParam : undefined,
      minPrice: minPriceParam || undefined,
      maxPrice: maxPriceParam || undefined,
      rating: ratingParam || undefined,
      inStock: inStockParam ? true : undefined,
    };

    productApi
      .getProducts(apiParams)
      .then((res) => {
        if (!isMounted) return;
        const items = res?.content || (Array.isArray(res) ? res : []);
        setProducts(items);
        setPageMeta({
          totalElements: res?.totalElements ?? items.length,
          totalPages: res?.totalPages ?? 1,
          number: res?.number ?? 0,
          size: res?.size ?? 12,
        });
        setIsLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching products', err);
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [
    searchQuery,
    categoryParam,
    searchParams.toString(),
    sortParam,
    pageParam,
  ]);

  // Update query params helper
  const updateQuery = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === undefined || val === '' || val === 'all' || (Array.isArray(val) && val.length === 0)) {
        newParams.delete(key);
      } else if (Array.isArray(val)) {
        newParams.delete(key);
        val.forEach((item) => newParams.append(key, item));
      } else {
        newParams.set(key, String(val));
      }
    });

    // Reset to page 0 if filters change (except when page itself is updated)
    if (!('page' in updates)) {
      newParams.delete('page');
    }

    setSearchParams(newParams);
  };

  const handleCategoryChange = (slug) => {
    updateQuery({ category: slug });
  };

  const handleBrandToggle = (brandSlug) => {
    const current = [...brandParam];
    const index = current.indexOf(brandSlug);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(brandSlug);
    }
    updateQuery({ brand: current });
  };

  const handlePriceChange = (min, max) => {
    updateQuery({ minPrice: min, maxPrice: max });
  };

  const handleRatingChange = (rating) => {
    updateQuery({ rating });
  };

  const handleInStockToggle = (inStock) => {
    updateQuery({ inStock: inStock ? 'true' : null });
  };

  const handleSortChange = (e) => {
    updateQuery({ sort: e.target.value });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const removeFilterChip = (type, value) => {
    if (type === 'search') updateQuery({ search: null });
    if (type === 'category') updateQuery({ category: 'all' });
    if (type === 'brand') handleBrandToggle(value);
    if (type === 'price') updateQuery({ minPrice: null, maxPrice: null });
    if (type === 'rating') updateQuery({ rating: null });
    if (type === 'inStock') updateQuery({ inStock: null });
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    categoryParam !== 'all' ||
    brandParam.length > 0 ||
    Boolean(minPriceParam) ||
    Boolean(maxPriceParam) ||
    Boolean(ratingParam) ||
    inStockParam;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-zinc-950 tracking-tight">
            Men&apos;s Sartorial <span className="text-yellow-600">Collection</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 mt-1">
            Explore handcrafted suiting, French linen shirts, bespoke trousers &amp; artisan leather footwear.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 self-start md:self-auto w-full md:w-auto justify-between md:justify-end">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-yellow-300 text-xs font-bold text-zinc-900 shadow-sm"
          >
            <SlidersHorizontal className="w-4 h-4 text-yellow-600" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-zinc-950" />
            )}
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 hidden sm:inline">Sort:</span>
            <select
              value={sortParam}
              onChange={handleSortChange}
              className="px-3 py-2 rounded-xl bg-white border border-yellow-300 text-xs font-semibold text-zinc-900 focus:outline-none focus:ring-2 focus:ring-yellow-400 shadow-sm"
            >
              <option value="createdAt,desc">Newest Arrivals</option>
              <option value="price,asc">Price: Low to High</option>
              <option value="price,desc">Price: High to Low</option>
              <option value="rating,desc">Customer Rating</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips Bar */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-white rounded-2xl border border-yellow-200 shadow-sm">
          <span className="text-xs font-semibold text-zinc-500">Active:</span>

          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs bg-zinc-950 text-yellow-400 font-bold">
              Search: &quot;{searchQuery}&quot;
              <button onClick={() => removeFilterChip('search')}><X className="w-3.5 h-3.5" /></button>
            </span>
          )}

          {categoryParam !== 'all' && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs bg-yellow-400 text-black font-bold">
              Category: {categories.find((c) => c.slug === categoryParam)?.name || categoryParam}
              <button onClick={() => removeFilterChip('category')}><X className="w-3.5 h-3.5" /></button>
            </span>
          )}

          {brandParam.map((b) => (
            <span key={b} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs bg-yellow-50 text-zinc-900 border border-yellow-300 font-medium">
              Brand: {b}
              <button onClick={() => removeFilterChip('brand', b)}><X className="w-3.5 h-3.5" /></button>
            </span>
          ))}

          {(minPriceParam || maxPriceParam) && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs bg-yellow-50 text-zinc-900 border border-yellow-300 font-medium">
              Price: ₹{minPriceParam || '0'} - ₹{maxPriceParam || '∞'}
              <button onClick={() => removeFilterChip('price')}><X className="w-3.5 h-3.5" /></button>
            </span>
          )}

          {ratingParam && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs bg-yellow-100 text-yellow-900 border border-yellow-300 font-medium">
              Rating: {ratingParam}★ &amp; up
              <button onClick={() => removeFilterChip('rating')}><X className="w-3.5 h-3.5" /></button>
            </span>
          )}

          {inStockParam && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs bg-emerald-50 text-emerald-700 font-medium">
              In Stock Only
              <button onClick={() => removeFilterChip('inStock')}><X className="w-3.5 h-3.5" /></button>
            </span>
          )}

          <button
            onClick={handleResetFilters}
            className="text-xs text-zinc-950 hover:text-yellow-700 hover:underline font-bold ml-auto"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Main Grid: Sidebar + Products */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-1">
          <ProductFilterSidebar
            categories={categories}
            brands={brands}
            selectedCategory={categoryParam}
            selectedBrands={brandParam}
            minPrice={minPriceParam}
            maxPrice={maxPriceParam}
            selectedRating={ratingParam}
            inStockOnly={inStockParam}
            onCategoryChange={handleCategoryChange}
            onBrandToggle={handleBrandToggle}
            onPriceChange={handlePriceChange}
            onRatingChange={handleRatingChange}
            onInStockToggle={handleInStockToggle}
            onResetFilters={handleResetFilters}
            totalResults={pageMeta.totalElements}
          />
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <ProductFilterSidebar
            isMobileDrawer
            onCloseMobileDrawer={() => setMobileFilterOpen(false)}
            categories={categories}
            brands={brands}
            selectedCategory={categoryParam}
            selectedBrands={brandParam}
            minPrice={minPriceParam}
            maxPrice={maxPriceParam}
            selectedRating={ratingParam}
            inStockOnly={inStockParam}
            onCategoryChange={handleCategoryChange}
            onBrandToggle={handleBrandToggle}
            onPriceChange={handlePriceChange}
            onRatingChange={handleRatingChange}
            onInStockToggle={handleInStockToggle}
            onResetFilters={handleResetFilters}
            totalResults={pageMeta.totalElements}
          />
        )}

        {/* Products Grid & Pagination */}
        <div className="lg:col-span-3 space-y-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {pageMeta.totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-yellow-200 pt-6">
                  <div className="text-xs text-zinc-500 font-medium text-center sm:text-left">
                    Showing {pageMeta.number * pageMeta.size + 1} to{' '}
                    {Math.min((pageMeta.number + 1) * pageMeta.size, pageMeta.totalElements)} of{' '}
                    {pageMeta.totalElements} garments
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      onClick={() => updateQuery({ page: Math.max(0, pageMeta.number - 1) })}
                      disabled={pageMeta.number === 0}
                      className="p-2 rounded-xl border border-yellow-200 bg-white text-zinc-700 hover:bg-yellow-50 hover:border-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    {[...Array(pageMeta.totalPages)].map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => updateQuery({ page: idx })}
                        className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                          pageMeta.number === idx
                            ? 'bg-zinc-950 text-yellow-400 shadow-sm'
                            : 'border border-yellow-200 bg-white text-zinc-800 hover:bg-yellow-50'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => updateQuery({ page: Math.min(pageMeta.totalPages - 1, pageMeta.number + 1) })}
                      disabled={pageMeta.number >= pageMeta.totalPages - 1}
                      className="p-2 rounded-xl border border-yellow-200 bg-white text-zinc-700 hover:bg-yellow-50 hover:border-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              title="No menswear pieces matched your criteria"
              description="Try clearing some filter chips or expanding your price range to see our full sartorial catalog."
              actionText="Reset All Filters"
              onAction={handleResetFilters}
            />
          )}
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}


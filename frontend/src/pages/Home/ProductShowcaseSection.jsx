import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/products/ProductCard';
import QuickViewModal from '../../components/products/QuickViewModal';
import { ProductGridSkeleton } from '../../components/common/Skeleton';
import { ArrowRight, Flame, Sparkles, TrendingUp, Award, Tag } from 'lucide-react';

export default function ProductShowcaseSection({
  title,
  subtitle,
  tag,
  products = [],
  loading = false,
  viewAllLink = '/shop',
  icon: Icon = Sparkles,
}) {
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const productList = Array.isArray(products)
    ? products
    : Array.isArray(products?.content)
    ? products.content
    : [];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          {tag && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">
              <Icon className="w-3.5 h-3.5" />
              <span>{tag}</span>
            </div>
          )}
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
          )}
        </div>

        {viewAllLink && (
          <Link
            to={viewAllLink}
            className="inline-flex items-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors group"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}
      </div>

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : productList.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {productList.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-8 text-center text-slate-400 border border-slate-100">
          No items currently in this collection.
        </div>
      )}

      {/* Quick view modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
}


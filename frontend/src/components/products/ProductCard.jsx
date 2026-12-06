import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Check } from 'lucide-react';
import { formatCurrency, calculateDiscount } from '../../utils/formatters';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAuthStore } from '../../store/useAuthStore';
import RatingStars from '../common/RatingStars';

export default function ProductCard({ product, onQuickView }) {
  const [isAdding, setIsAdding] = useState(false);

  const { addToCart } = useCartStore();
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  const isFavorited = isInWishlist(product.id);
  const discount = product.discountPercentage || calculateDiscount(product.originalPrice, product.sellingPrice);
  const isOutOfStock = product.stockStatus === 'OUT_OF_STOCK' || product.stockQuantity === 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    setIsAdding(true);
    await addToCart(product, product.variants?.[0] || null, 1);
    setTimeout(() => setIsAdding(false), 800);
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product, isAuthenticated);
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) onQuickView(product);
  };

  return (
    <div className="group relative bg-white rounded-3xl p-4 border border-yellow-200 hover:border-zinc-950 hover:shadow-2xl hover:shadow-yellow-400/20 transition-all duration-300 flex flex-col justify-between">
      <div>
        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-yellow-50/40 flex items-center justify-center mb-4 border border-yellow-100">
          <img
            src={product.primaryImage || product.thumbnail || (typeof product.images?.[0] === 'string' ? product.images[0] : product.images?.[0]?.imageUrl)}
            alt={product.name || product.title}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
            loading="lazy"
          />

          {/* Badges Overlay */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {discount > 0 && (
              <span className="inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-black bg-zinc-950 text-yellow-400 shadow-sm">
                -{discount}% OFF
              </span>
            )}
            {product.isNewArrival && (
              <span className="inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-black bg-yellow-400 text-black shadow-sm">
                NEW
              </span>
            )}
            {product.isBestSeller && !product.isNewArrival && (
              <span className="inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-white/95 text-zinc-950 border border-zinc-200 shadow-sm">
                BESTSELLER
              </span>
            )}
          </div>

          {/* Wishlist & Quick View */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
            <button
              onClick={handleToggleWishlist}
              className={`p-2 rounded-xl transition-all shadow-sm ${
                isFavorited
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/95 backdrop-blur-sm text-zinc-700 hover:text-zinc-950 border border-zinc-200'
              }`}
              title={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-white text-white' : ''}`} />
            </button>

            <button
              onClick={handleQuickView}
              className="p-2 rounded-xl bg-white/95 backdrop-blur-sm text-zinc-700 hover:text-zinc-950 border border-zinc-200 transition-all shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
              title="Quick preview"
              aria-label="Quick preview"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] flex items-center justify-center p-4">
              <span className="bg-zinc-950 text-yellow-400 px-3 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider shadow">
                Sold Out
              </span>
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-yellow-700 tracking-wider uppercase text-[11px]">
              {product.brand?.name || 'AURELIUS SARTORIAL'}
            </span>
            {product.stockStatus === 'LOW_STOCK' && (
              <span className="text-[11px] font-bold text-zinc-900 bg-yellow-200 px-2 py-0.5 rounded-full">
                Only {product.stockQuantity} left
              </span>
            )}
          </div>

          <Link
            to={`/product/${product.slug || product.id}`}
            className="block font-serif font-bold text-zinc-950 hover:text-yellow-700 transition-colors line-clamp-2 text-sm leading-snug"
          >
            {product.name || product.title}
          </Link>

          <div className="pt-0.5">
            <RatingStars
              rating={product.averageRating || product.rating || 4.8}
              reviewCount={product.totalReviews ?? product.reviewCount ?? 2}
              showValue
              size="xs"
            />
          </div>
        </div>
      </div>

      {/* Pricing & CTA */}
      <div className="pt-4 mt-3 border-t border-yellow-100 flex items-center justify-between gap-3">
        <div>
          <div className="text-lg font-black text-zinc-950 leading-tight">
            {formatCurrency(product.sellingPrice)}
          </div>
          {product.originalPrice > product.sellingPrice && (
            <div className="text-xs text-zinc-400 line-through">
              {formatCurrency(product.originalPrice)}
            </div>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAdding}
          className={`relative p-2.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
            isOutOfStock
              ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
              : isAdding
              ? 'bg-emerald-600 text-white'
              : 'bg-zinc-950 hover:bg-yellow-400 text-yellow-400 hover:text-black shadow-md'
          }`}
          aria-label={`Add ${product.name || product.title} to bag`}
        >
          {isAdding ? (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Add</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

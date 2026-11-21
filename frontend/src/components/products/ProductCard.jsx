import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Star, Check, Zap } from 'lucide-react';
import { formatCurrency, calculateDiscount } from '../../utils/formatters';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAuthStore } from '../../store/useAuthStore';
import RatingStars from '../common/RatingStars';
import Badge from '../common/Badge';

export default function ProductCard({ product, onQuickView }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const navigate = useNavigate();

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
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative bg-white rounded-3xl p-4 border border-stone-200 hover:border-amber-500/50 hover:shadow-2xl hover:shadow-amber-900/5 transition-all duration-300 flex flex-col justify-between"
    >
      {/* Top Badges & Actions */}
      <div>
        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-stone-100 flex items-center justify-center mb-4">
          {/* Main Image */}
          <img
            src={product.primaryImage || product.thumbnail || (typeof product.images?.[0] === 'string' ? product.images[0] : product.images?.[0]?.imageUrl)}
            alt={product.name || product.title}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
            loading="lazy"
          />

          {/* Badges Overlay */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {discount > 0 && (
              <span className="inline-block px-2 py-0.5 rounded-lg text-[11px] font-extrabold bg-stone-900 text-amber-300 shadow-sm border border-amber-400/30">
                -{discount}% OFF
              </span>
            )}
            {product.isNewArrival && (
              <span className="inline-block px-2 py-0.5 rounded-lg text-[11px] font-bold bg-amber-400 text-stone-950 shadow-sm">
                NEW
              </span>
            )}
            {product.isBestSeller && !product.isNewArrival && (
              <span className="inline-block px-2 py-0.5 rounded-lg text-[11px] font-bold bg-stone-900 text-stone-200 shadow-sm">
                BESTSELLER
              </span>
            )}
          </div>

          {/* Top Right Wishlist & Quick View Buttons */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
            <button
              onClick={handleToggleWishlist}
              className={`p-2 rounded-xl transition-all shadow-sm ${
                isFavorited
                  ? 'bg-rose-50 text-rose-500'
                  : 'bg-white/90 backdrop-blur-sm text-stone-600 hover:text-rose-500 hover:bg-white'
              }`}
              title={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>

            <button
              onClick={handleQuickView}
              className="p-2 rounded-xl bg-white/90 backdrop-blur-sm text-stone-600 hover:text-stone-950 hover:bg-white transition-all shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
              title="Quick preview"
              aria-label="Quick preview"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {/* Stock overlay when out of stock */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-stone-950/70 backdrop-blur-[2px] flex items-center justify-center p-4">
              <span className="bg-white text-stone-900 px-3 py-1.5 rounded-xl font-bold text-xs uppercase tracking-wider shadow">
                Sold Out
              </span>
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-1.5">
          {/* Brand & Stock Status */}
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-amber-800 tracking-wider uppercase text-[11px]">
              {product.brand?.name || 'AURELIUS SARTORIAL'}
            </span>
            {product.stockStatus === 'LOW_STOCK' && (
              <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                Only {product.stockQuantity} tailored pieces left
              </span>
            )}
          </div>

          {/* Title */}
          <Link
            to={`/product/${product.slug || product.id}`}
            className="block font-serif font-bold text-stone-900 hover:text-amber-800 transition-colors line-clamp-2 text-sm leading-snug"
          >
            {product.name || product.title}
          </Link>

          {/* Rating */}
          <div className="pt-0.5">
            <RatingStars
              rating={product.averageRating || product.rating || 4.8}
              reviewCount={product.totalReviews || product.reviewCount || 42}
              showValue
              size="xs"
            />
          </div>
        </div>
      </div>

      {/* Pricing and Add to Cart Button */}
      <div className="pt-4 mt-3 border-t border-stone-100 flex items-center justify-between gap-3">
        <div>
          <div className="text-lg font-extrabold text-stone-900 leading-tight">
            {formatCurrency(product.sellingPrice)}
          </div>
          {product.originalPrice > product.sellingPrice && (
            <div className="text-xs text-stone-400 line-through">
              {formatCurrency(product.originalPrice)}
            </div>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAdding}
          className={`relative p-2.5 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
            isOutOfStock
              ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
              : isAdding
              ? 'bg-emerald-700 text-white'
              : 'bg-stone-950 hover:bg-stone-800 text-white shadow-md shadow-stone-900/15'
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


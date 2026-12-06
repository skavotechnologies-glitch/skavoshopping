import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { X, ShoppingBag, Heart, Check, ExternalLink } from 'lucide-react';
import { formatCurrency, calculateDiscount } from '../../utils/formatters';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAuthStore } from '../../store/useAuthStore';
import RatingStars from '../common/RatingStars';
import { AnimatePresence, motion } from 'framer-motion';

export default function QuickViewModal({ product, isOpen, onClose }) {
  if (!isOpen || !product) return null;

  const [selectedVariant, setSelectedVariant] = useState(
    product.variants?.[0] || null
  );
  const [quantity, setQuantity] = useState(1);
  const primaryImg = product.primaryImage || product.thumbnail || (typeof product.images?.[0] === 'string' ? product.images[0] : product.images?.[0]?.imageUrl) || '';
  const [selectedImage, setSelectedImage] = useState(primaryImg);
  const [isAdding, setIsAdding] = useState(false);

  const navigate = useNavigate();
  const { addToCart } = useCartStore();
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  const isFavorited = isInWishlist(product.id);
  const currentPrice = selectedVariant?.price || product.sellingPrice;
  const discount = product.discountPercentage || calculateDiscount(product.originalPrice, currentPrice);

  const handleAddToCart = async () => {
    setIsAdding(true);
    await addToCart(product, selectedVariant, quantity);
    setTimeout(() => setIsAdding(false), 700);
  };

  const handleBuyNow = async () => {
    await addToCart(product, selectedVariant, quantity);
    onClose();
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-4xl bg-zinc-900 rounded-3xl shadow-2xl border border-yellow-400/30 overflow-hidden my-8"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black text-zinc-300 hover:text-yellow-400 border border-zinc-700 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Gallery Section */}
            <div className="p-6 md:p-8 bg-zinc-950 flex flex-col justify-between">
              <div className="aspect-[3/4] rounded-2xl bg-zinc-900 overflow-hidden flex items-center justify-center border border-zinc-800">
                <img
                  src={selectedImage}
                  alt={product.name || product.title}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {product.images && product.images.length > 1 && (
                <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
                  {product.images.map((img, idx) => {
                    const imgUrl = typeof img === 'string' ? img : (img?.imageUrl || '');
                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(imgUrl)}
                        className={`w-16 h-16 rounded-xl bg-zinc-900 overflow-hidden border-2 transition-all shrink-0 ${
                          selectedImage === imgUrl
                            ? 'border-yellow-400 shadow-sm'
                            : 'border-zinc-800 hover:border-zinc-600'
                        }`}
                      >
                        <img src={imgUrl} alt="" className="w-full h-full object-cover object-top" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Info Section */}
            <div className="p-6 md:p-8 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-black bg-yellow-400 px-2.5 py-1 rounded-full">
                    {product.brand?.name || 'AURELIUS'}
                  </span>
                  <span className="text-xs text-zinc-400 font-mono">
                    SKU: {product.sku || 'AS-SKU'}
                  </span>
                </div>

                <h3 className="text-xl font-serif font-bold text-white leading-snug">
                  {product.name || product.title}
                </h3>

                <div className="mt-2 flex items-center gap-3">
                  <RatingStars rating={product.averageRating || product.rating || 4.8} reviewCount={product.totalReviews || product.reviewCount} showValue />
                  <span className="text-xs text-zinc-700">|</span>
                  <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> {(product.stockQuantity > 0 || product.inStock) ? 'In Stock & Ready to Ship' : 'Low Stock Alert'}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-2xl font-black text-yellow-400">
                    {formatCurrency(currentPrice)}
                  </span>
                  {product.originalPrice > currentPrice && (
                    <>
                      <span className="text-sm text-zinc-500 line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                      <span className="text-xs font-black text-black bg-yellow-400 px-2 py-0.5 rounded-md">
                        Save {discount}%
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-3 text-sm text-zinc-400 line-clamp-3">
                  {product.shortDescription || product.description}
                </p>

                {product.variants && product.variants.length > 0 && (
                  <div className="mt-5 space-y-2">
                    <label className="text-xs font-bold text-white uppercase tracking-wider">
                      Select Size &amp; Fit:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {product.variants.map((v) => {
                        const variantLabel = v.name || [v.storage, v.color, v.size].filter(Boolean).join(' / ') || v.sku || 'Standard';
                        return (
                          <button
                            key={v.id}
                            onClick={() => setSelectedVariant(v)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                              selectedVariant?.id === v.id
                                ? 'border-yellow-400 bg-yellow-400 text-black shadow-sm'
                                : 'border-zinc-700 text-zinc-300 bg-zinc-950 hover:border-yellow-400/50'
                            }`}
                          >
                            {variantLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-4 border-t border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-zinc-700 rounded-xl bg-zinc-950 p-1">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-zinc-300 hover:bg-zinc-800"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-white">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-zinc-300 hover:bg-zinc-800"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    disabled={isAdding}
                    className="flex-1 btn-secondary py-3"
                  >
                    {isAdding ? <Check className="w-5 h-5" /> : <ShoppingBag className="w-5 h-5" />}
                    <span>{isAdding ? 'Added to Bag' : 'Add to Bag'}</span>
                  </button>

                  <button
                    onClick={() => toggleWishlist(product, isAuthenticated)}
                    className={`p-3 rounded-xl border transition-colors ${
                      isFavorited
                        ? 'border-rose-500 bg-rose-500/15 text-rose-400'
                        : 'border-zinc-700 text-zinc-300 hover:border-yellow-400'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${isFavorited ? 'fill-rose-400' : ''}`} />
                  </button>
                </div>

                <div className="flex gap-2">
                  <button onClick={handleBuyNow} className="flex-1 btn-primary py-2.5 text-xs">
                    Instant Checkout (Razorpay / COD)
                  </button>
                  <Link
                    to={`/product/${product.slug || product.id}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-700 text-xs font-semibold text-zinc-200 hover:border-yellow-400 hover:text-yellow-400"
                  >
                    <span>Reviews &amp; Details</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

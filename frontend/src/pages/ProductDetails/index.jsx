import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productApi, reviewApi } from '../../services/api';
import { formatCurrency, calculateDiscount, formatDate } from '../../utils/formatters';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAuthStore } from '../../store/useAuthStore';
import { toast } from '../../store/useToastStore';
import RatingStars from '../../components/common/RatingStars';
import ProductCard from '../../components/products/ProductCard';
import { DetailsSkeleton } from '../../components/common/Skeleton';
import {
  Heart,
  ShoppingBag,
  Truck,
  Check,
  Star,
  Scissors,
  Share2,
  CheckCircle2,
  MessageSquare,
  ChevronRight,
  Crown,
} from 'lucide-react';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeTab, setActiveTab] = useState('specs'); // 'specs', 'description'

  // Review Form State
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const { addToCart } = useCartStore();
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (user?.fullName && !reviewerName) {
      setReviewerName(user.fullName);
    }
  }, [user, reviewerName]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    productApi
      .getProductById(id)
      .then((data) => {
        if (!isMounted) return;
        setProduct(data);
        const primaryImg = data.primaryImage || data.thumbnail || (typeof data.images?.[0] === 'string' ? data.images[0] : data.images?.[0]?.imageUrl) || '';
        setSelectedImage(primaryImg);
        setSelectedVariant(data.variants?.[0] || null);
        return reviewApi.getReviews(data.id);
      })
      .then((revs) => {
        if (isMounted && revs) {
          const list = Array.isArray(revs) ? revs : (Array.isArray(revs?.content) ? revs.content : (Array.isArray(revs?.data) ? revs.data : []));
          setReviews(list);
        }
      })
      .catch((err) => {
        console.error('Error fetching product details', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-serif font-black text-white mb-2">Item Not Found</h2>
        <p className="text-sm text-zinc-400 mb-6">The requested garment could not be located in our atelier catalog.</p>
        <Link to="/shop" className="btn-primary">Browse Men&apos;s Collections</Link>
      </div>
    );
  }

  const isFavorited = isInWishlist(product.id);
  const currentPrice = selectedVariant?.price || product.sellingPrice;
  const discount = product.discountPercentage || calculateDiscount(product.originalPrice, currentPrice);
  const isOutOfStock = product.stockStatus === 'OUT_OF_STOCK' || product.stockQuantity === 0;

  const computedAvgRating = reviews.length > 0
    ? reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / reviews.length
    : Number(product.averageRating || product.rating || 4.8);
  const totalReviewCount = reviews.length || product.totalReviews || product.reviewCount || 0;

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    await addToCart(product, selectedVariant, quantity);
  };

  const handleBuyNow = async () => {
    if (isOutOfStock) return;
    await addToCart(product, selectedVariant, quantity);
    navigate('/checkout');
  };

  const handleShare = () => {
    const prodName = product.name || product.title;
    if (navigator.share) {
      navigator.share({
        title: prodName,
        text: `Check out ${prodName} at AURELIUS SARTORIAL!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Product link copied to clipboard!');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) {
      toast.warning('Please enter both review headline and feedback details');
      return;
    }
    const finalAuthor = (user?.fullName || reviewerName || 'Atelier Client').trim();
    setReviewSubmitting(true);
    try {
      const newRev = await reviewApi.addReview({
        productId: product.id,
        reviewerName: finalAuthor,
        userName: finalAuthor,
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
      });
      const updatedReviews = [newRev, ...reviews];
      setReviews(updatedReviews);
      const nextAvg = updatedReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / updatedReviews.length;
      setProduct((prev) => ({
        ...prev,
        averageRating: nextAvg,
        rating: nextAvg,
        totalReviews: updatedReviews.length,
      }));
      setShowReviewForm(false);
      setReviewTitle('');
      setReviewComment('');
      setReviewRating(5);
      toast.success('Thank you! Your product review has been published.');
    } catch (err) {
      toast.error(err.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const scrollToReviews = () => {
    const el = document.getElementById('product-reviews');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
        <Link to="/" className="hover:text-yellow-400 transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-yellow-400 transition-colors">Wardrobe</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          to={`/shop?category=${product.category?.slug}`}
          className="hover:text-yellow-400 transition-colors"
        >
          {product.category?.name || 'Category'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-yellow-400 font-semibold truncate max-w-xs">{product.name || product.title}</span>
      </nav>

      {/* Main Product Showcase Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left Gallery & Zoom */}
        <div className="lg:col-span-6 space-y-4">
          <div
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
            className="relative aspect-[3/4] rounded-3xl bg-zinc-900 border border-zinc-800 overflow-hidden flex items-center justify-center cursor-crosshair group shadow-2xl"
          >
            <img
              src={selectedImage}
              alt={product.name || product.title}
              className={`w-full h-full object-cover object-top transition-transform duration-200 ${
                isZoomed ? 'scale-150 pointer-events-none' : 'scale-100'
              }`}
              style={
                isZoomed
                  ? {
                      transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
                    }
                  : {}
              }
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5 pointer-events-none">
              {discount > 0 && (
                <span className="px-3 py-1 rounded-lg text-xs font-black bg-yellow-400 text-black shadow-md">
                  SAVE {discount}%
                </span>
              )}
              {product.isNewArrival && (
                <span className="px-3 py-1 rounded-lg text-xs font-bold bg-black/90 text-yellow-400 border border-yellow-400/40 shadow-sm">
                  NEW SEASON
                </span>
              )}
            </div>

            <div className="absolute bottom-4 right-4 bg-black/85 backdrop-blur-sm px-3 py-1 rounded-xl text-[11px] font-medium text-yellow-400 pointer-events-none border border-yellow-400/30">
              Hover image to inspect weave
            </div>
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => {
                const imgUrl = typeof img === 'string' ? img : (img?.imageUrl || '');
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`w-20 h-24 rounded-2xl bg-zinc-900 overflow-hidden border-2 transition-all shrink-0 ${
                      selectedImage === imgUrl
                        ? 'border-yellow-400 shadow-md shadow-yellow-400/20 scale-95'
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

        {/* Right Details & Configuration */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black uppercase tracking-widest text-black bg-yellow-400 px-3 py-1 rounded-full">
                {product.brand?.name || 'AURELIUS SARTORIAL'}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-zinc-400">SKU: {product.sku}</span>
                <button
                  onClick={handleShare}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-yellow-400 hover:bg-zinc-900 transition-colors"
                  title="Share look"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black text-white leading-tight">
              {product.name || product.title}
            </h1>

            {/* Ratings & Stock */}
            <div className="mt-3 flex items-center gap-4 flex-wrap">
              <button type="button" onClick={scrollToReviews} className="hover:opacity-90 transition-opacity">
                <RatingStars rating={computedAvgRating} reviewCount={totalReviewCount} showValue size="md" />
              </button>
              <span className="text-zinc-700">|</span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-500/30">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                {(product.stockQuantity > 0 || product.inStock) ? 'Tailored & Ready for Dispatch' : 'Limited Atelier Stock'}
              </span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="p-5 rounded-2xl bg-zinc-900 border border-yellow-400/25 flex items-baseline gap-4 flex-wrap">
            <span className="text-3xl sm:text-4xl font-black text-yellow-400">
              {formatCurrency(currentPrice)}
            </span>
            {product.originalPrice > currentPrice && (
              <>
                <span className="text-base text-zinc-500 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
                <span className="text-xs font-black text-black bg-yellow-400 px-2.5 py-1 rounded-lg">
                  Save {formatCurrency(product.originalPrice - currentPrice)} ({discount}%)
                </span>
              </>
            )}
            <div className="w-full text-xs text-zinc-400 pt-1">
              Inclusive of all taxes. Razorpay Online Pay &amp; Cash on Delivery available across India.
            </div>
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed">
            {product.shortDescription || product.description}
          </p>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-white">
                  Select Size &amp; Fit:
                </label>
                <span className="text-xs font-semibold text-yellow-400 hover:underline cursor-pointer flex items-center gap-1">
                  <Scissors className="w-3.5 h-3.5" />
                  <span>Size &amp; Tailoring Guide</span>
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const isSelected = selectedVariant?.id === variant.id;
                  const variantLabel = variant.name || [variant.size, variant.color].filter(Boolean).join(' - ') || variant.sku || 'Standard';
                  return (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'border-yellow-400 bg-yellow-400 text-black shadow-md shadow-yellow-400/20'
                          : 'border-zinc-700 text-zinc-200 bg-zinc-900 hover:border-yellow-400/50'
                      }`}
                    >
                      {variant.colorHex && (
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                      )}
                      <span>{variantLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity and Actions */}
          <div className="space-y-4 pt-4 border-t border-zinc-800">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-zinc-700 rounded-xl bg-zinc-900 p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-zinc-200 hover:bg-zinc-800 hover:text-yellow-400 transition-colors"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-bold text-white">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-zinc-200 hover:bg-zinc-800 hover:text-yellow-400 transition-colors"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 btn-secondary py-3.5 text-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Shopping Bag</span>
              </button>

              <button
                onClick={() => toggleWishlist(product, isAuthenticated)}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isFavorited
                    ? 'border-rose-500 bg-rose-500/15 text-rose-400'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-yellow-400 hover:text-yellow-400'
                }`}
                title="Wishlist"
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-rose-400' : ''}`} />
              </button>
            </div>

            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="w-full btn-primary py-3.5 text-sm font-black shadow-xl"
            >
              <span>Instant Checkout (Razorpay Online / Cash on Delivery)</span>
            </button>
          </div>

          {/* Assurance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-zinc-800">
            <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
              <Crown className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">Perfect Fit Guarantee</p>
                <p className="text-[11px] text-zinc-400 leading-tight">
                  {product.warranty || product.warrantyInfo || 'Complimentary doorstep alterations if sizing adjustments are required'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-start gap-3">
              <Truck className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">Garment-Bag Delivery</p>
                <p className="text-[11px] text-zinc-400 leading-tight">
                  {product.deliveryInfo || 'Dispatched in breathable luxury suit bag with wooden contour hanger'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Craftsmanship Tabs */}
      <div className="pt-8 border-t border-zinc-800">
        <div className="flex items-center gap-6 border-b border-zinc-800 pb-px">
          <button
            onClick={() => setActiveTab('specs')}
            className={`pb-4 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'specs'
                ? 'border-yellow-400 text-yellow-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Fabric &amp; Tailoring Specifications
          </button>
          <button
            onClick={() => setActiveTab('description')}
            className={`pb-4 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'description'
                ? 'border-yellow-400 text-yellow-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Sartorial Story &amp; Fit Notes
          </button>
        </div>

        {activeTab === 'specs' && (
          <div className="py-8 max-w-4xl">
            <h3 className="text-base font-bold text-white mb-4">
              Garment Composition, Origin &amp; Weave
            </h3>
            {(() => {
              const specList = Array.isArray(product.specifications)
                ? product.specifications.map((s) => ({
                    key: s.specKey || s.key || s.name || 'Detail',
                    value: s.specValue || s.value || '',
                  }))
                : (product.specifications && typeof product.specifications === 'object')
                ? Object.entries(product.specifications).map(([key, value]) => ({
                    key,
                    value: typeof value === 'object' ? JSON.stringify(value) : String(value),
                  }))
                : [];

              if (specList.length === 0) {
                return (
                  <p className="text-sm text-zinc-400">
                    Detailed fabric composition is cataloged by our tailoring atelier.
                  </p>
                );
              }

              return (
                <div className="rounded-2xl border border-zinc-800 overflow-hidden divide-y divide-zinc-800 bg-zinc-900">
                  {specList.map((item, idx) => (
                    <div
                      key={idx}
                      className={`grid grid-cols-1 sm:grid-cols-3 p-4 text-xs ${
                        idx % 2 === 0 ? 'bg-zinc-950/60' : 'bg-zinc-900'
                      }`}
                    >
                      <span className="font-bold text-yellow-400 sm:col-span-1">{item.key}</span>
                      <span className="text-zinc-200 sm:col-span-2 mt-1 sm:mt-0 font-medium">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {activeTab === 'description' && (
          <div className="py-8 max-w-3xl space-y-4">
            <h3 className="text-base font-serif font-bold text-white">Craftsmanship &amp; Design Notes</h3>
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line font-serif">
              {product.description || product.shortDescription}
            </p>
          </div>
        )}
      </div>

      {/* DEDICATED PRODUCT REVIEWS SECTION (Visible on every product page) */}
      <section id="product-reviews" className="pt-10 border-t border-zinc-800 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-yellow-400 uppercase tracking-widest">
              VERIFIED CLIENT FEEDBACK
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-white mt-1">
              Customer Ratings &amp; Reviews
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="btn-primary text-xs py-3 px-5 self-start sm:self-auto"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{showReviewForm ? 'Close Review Form' : 'Write a Product Review'}</span>
          </button>
        </div>

        {/* Summary & Breakdown Card */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 rounded-3xl bg-zinc-900 border border-yellow-400/25">
          <div className="md:col-span-4 flex flex-col items-center justify-center text-center md:border-r md:border-zinc-800 md:pr-6 py-2">
            <div className="text-5xl font-serif font-black text-yellow-400">
              {computedAvgRating.toFixed(1)}
            </div>
            <div className="mt-2">
              <RatingStars rating={computedAvgRating} size="md" />
            </div>
            <p className="text-xs text-zinc-400 mt-2">
              Based on <strong className="text-white">{totalReviewCount}</strong> client reviews
            </p>
          </div>

          <div className="md:col-span-8 space-y-2.5 flex flex-col justify-center">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = reviews.filter((r) => Math.round(Number(r.rating) || 0) === star).length;
              const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : (star === 5 ? 85 : star === 4 ? 15 : 0);
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-10 font-bold text-zinc-300 flex items-center gap-1">
                    {star} <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-yellow-400 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-zinc-400 font-mono">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Review Form */}
        {showReviewForm && (
          <form onSubmit={handleSubmitReview} className="p-6 sm:p-8 rounded-3xl bg-zinc-900 border border-yellow-400/50 shadow-2xl space-y-5">
            <h4 className="font-bold text-white text-base">Share Your Experience with {product.name || product.title}</h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-2 uppercase tracking-wider">
                  Your Star Rating *
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="p-1.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-yellow-400 hover:scale-110 transition-all"
                    >
                      <Star className={`w-6 h-6 ${star <= reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-600'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-2 uppercase tracking-wider">
                  Your Name *
                </label>
                <input
                  type="text"
                  value={user?.fullName || reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  disabled={Boolean(user?.fullName)}
                  placeholder="e.g. Vikram S."
                  className="input-field disabled:opacity-75"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1.5 uppercase tracking-wider">
                Review Headline *
              </label>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="e.g. Impeccable drape, tailoring, and fabric weight"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1.5 uppercase tracking-wider">
                Detailed Fit &amp; Quality Feedback *
              </label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share details about sizing, comfort, stitching, and delivery..."
                className="input-field"
                required
              />
            </div>

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-zinc-300 bg-zinc-800 hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="btn-primary text-xs py-2.5 px-6"
              >
                {reviewSubmitting ? 'Publishing...' : 'Publish Review'}
              </button>
            </div>
          </form>
        )}

        {/* Reviews Grid */}
        {reviews.length === 0 ? (
          <div className="p-8 rounded-3xl bg-zinc-900 border border-zinc-800 text-center space-y-3">
            <p className="text-sm text-zinc-300 font-semibold">No reviews yet for this garment.</p>
            <p className="text-xs text-zinc-500">Be the first client to review this piece!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => {
              const author = rev.authorName || rev.userName || 'Atelier Client';
              const revDate = rev.createdAt || rev.date;
              const isVerified = rev.verifiedPurchase ?? rev.verified ?? false;

              return (
                <div key={rev.id} className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 hover:border-yellow-400/40 transition-colors space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <RatingStars rating={rev.rating} size="sm" />
                      <h5 className="font-bold text-white text-sm pt-1">{rev.title}</h5>
                    </div>
                    <span className="text-[11px] text-zinc-500 shrink-0">
                      {revDate ? formatDate(revDate) : 'Recent'}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed">{rev.comment}</p>

                  <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-yellow-400 text-black font-black flex items-center justify-center text-[10px]">
                        {author.charAt(0).toUpperCase()}
                      </span>
                      <span className="font-bold text-white">{author}</span>
                    </div>
                    {isVerified && (
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified Client
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Related Products Showcase */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <div className="pt-12 border-t border-zinc-800">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-yellow-400">
              COMPLETE THE ENSEMBLE
            </span>
            <h3 className="text-2xl font-serif font-black text-white mt-1">
              Complementary Sartorial Pieces
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {product.relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

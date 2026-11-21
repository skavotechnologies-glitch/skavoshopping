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
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  Star,
  Scissors,
  Share2,
  CheckCircle2,
  MessageSquare,
  Sparkles,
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
  const [activeTab, setActiveTab] = useState('specs'); // 'specs', 'description', 'reviews'

  // Review Form State
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const { addToCart } = useCartStore();
  const { isInWishlist, toggleWishlist } = useWishlistStore();
  const { user, isAuthenticated } = useAuthStore();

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

        // Fetch reviews for this product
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
        <h2 className="text-2xl font-serif font-black text-stone-900 mb-2">Item Not Found</h2>
        <p className="text-sm text-stone-500 mb-6">The requested garment could not be located in our atelier catalog.</p>
        <Link to="/shop" className="btn-primary">Browse Men's Collections</Link>
      </div>
    );
  }

  const isFavorited = isInWishlist(product.id);
  const currentPrice = selectedVariant?.price || product.sellingPrice;
  const discount = product.discountPercentage || calculateDiscount(product.originalPrice, currentPrice);
  const isOutOfStock = product.stockStatus === 'OUT_OF_STOCK' || product.stockQuantity === 0;

  // Zoom logic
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
      toast.warning('Please enter both review title and details');
      return;
    }
    setReviewSubmitting(true);
    try {
      const newRev = await reviewApi.addReview({
        productId: product.id,
        userName: user?.fullName || 'Verified Atelier Client',
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviews([newRev, ...reviews]);
      setShowReviewForm(false);
      setReviewTitle('');
      setReviewComment('');
      toast.success('Thank you! Your verified review has been published.');
    } catch (err) {
      toast.error('Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-stone-500 font-medium">
        <Link to="/" className="hover:text-amber-800 transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-amber-800 transition-colors">Wardrobe</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          to={`/shop?category=${product.category?.slug}`}
          className="hover:text-amber-800 transition-colors"
        >
          {product.category?.name || 'Category'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-stone-900 font-semibold truncate max-w-xs">{product.name || product.title}</span>
      </nav>

      {/* Main Product Showcase Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left Gallery & Zoom (5-6 Cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
            className="relative aspect-[3/4] rounded-3xl bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center cursor-crosshair group shadow-sm"
          >
            <img
              src={selectedImage}
              alt={product.title}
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
                <span className="px-2.5 py-1 rounded-lg text-xs font-black bg-stone-950 text-amber-300 shadow-sm border border-amber-400/30">
                  SAVE {discount}%
                </span>
              )}
              {product.isNewArrival && (
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-400 text-stone-950 shadow-sm">
                  NEW SEASON
                </span>
              )}
            </div>

            <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-xl text-[11px] font-medium text-stone-600 pointer-events-none border border-stone-200">
              Hover image to inspect weave
            </div>
          </div>

          {/* Thumbnail Strip */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => {
                const imgUrl = typeof img === 'string' ? img : (img?.imageUrl || '');
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`w-20 h-24 rounded-2xl bg-stone-100 overflow-hidden border-2 transition-all shrink-0 ${
                      selectedImage === imgUrl
                        ? 'border-amber-600 shadow-md scale-95'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <img src={imgUrl} alt="" className="w-full h-full object-cover object-top" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Details & Configuration (6-7 Cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            {/* Brand, SKU & Actions */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                {product.brand?.name || 'AURELIUS SARTORIAL'}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-stone-400">SKU: {product.sku}</span>
                <button
                  onClick={handleShare}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
                  title="Share look"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black text-stone-950 leading-tight">
              {product.name || product.title}
            </h1>

            {/* Ratings & Stock */}
            <div className="mt-3 flex items-center gap-4 flex-wrap">
              <RatingStars rating={product.averageRating || product.rating || 4.8} reviewCount={reviews.length || product.totalReviews || product.reviewCount} showValue size="md" />
              <span className="text-stone-300">|</span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-200">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                {(product.stockQuantity > 0 || product.inStock) ? 'Tailored & Ready for Dispatch' : 'Limited Atelier Stock'}
              </span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="p-5 rounded-2xl bg-stone-100/70 border border-stone-200 flex items-baseline gap-4 flex-wrap">
            <span className="text-3xl sm:text-4xl font-black text-stone-950">
              {formatCurrency(currentPrice)}
            </span>
            {product.originalPrice > currentPrice && (
              <>
                <span className="text-base text-stone-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
                <span className="text-xs font-extrabold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg">
                  Save {formatCurrency(product.originalPrice - currentPrice)} ({discount}%)
                </span>
              </>
            )}
            <div className="w-full text-xs text-stone-500 pt-1">
              Inclusive of all taxes. Complimentary White-Glove Garment-Bag Delivery across India.
            </div>
          </div>

          {/* Short Description */}
          <p className="text-sm text-stone-600 leading-relaxed">
            {product.shortDescription || product.description}
          </p>

          {/* Variant Selector (Sizes, Colors, Fits) */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-900">
                  Select Size & Fit:
                </label>
                <span className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer flex items-center gap-1">
                  <Scissors className="w-3.5 h-3.5" />
                  <span>Size & Tailoring Guide</span>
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
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'border-stone-950 bg-stone-950 text-white shadow-md'
                          : 'border-stone-200 text-stone-700 bg-white hover:border-stone-400'
                      }`}
                    >
                      {variant.colorHex && (
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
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
          <div className="space-y-4 pt-4 border-t border-stone-200">
            <div className="flex items-center gap-4">
              {/* Quantity */}
              <div className="flex items-center border border-stone-200 rounded-xl bg-white p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-stone-700 hover:bg-stone-100 transition-colors"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-bold text-stone-900">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-stone-700 hover:bg-stone-100 transition-colors"
                >
                  +
                </button>
              </div>

              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 btn-primary py-3.5 text-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Shopping Bag</span>
              </button>

              {/* Wishlist */}
              <button
                onClick={() => toggleWishlist(product, isAuthenticated)}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isFavorited
                    ? 'border-rose-200 bg-rose-50 text-rose-500'
                    : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                }`}
                title="Wishlist"
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-rose-500' : ''}`} />
              </button>
            </div>

            {/* 1-Click Buy Now */}
            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="w-full btn-gold py-3.5 text-sm font-bold shadow-lg"
            >
              <span>Instant Checkout with Razorpay & COD</span>
            </button>
          </div>

          {/* Tailoring & Delivery Assurance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-stone-100">
            <div className="p-3.5 rounded-2xl bg-white border border-stone-200 flex items-start gap-3 shadow-sm">
              <Crown className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-stone-900">Perfect Fit Guarantee</p>
                <p className="text-[11px] text-stone-500 leading-tight">
                  {product.warranty || 'Complimentary doorstep alterations if sizing adjustments are required'}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-stone-200 flex items-start gap-3 shadow-sm">
              <Truck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-stone-900">Garment-Bag Delivery</p>
                <p className="text-[11px] text-stone-500 leading-tight">
                  {product.deliveryInfo || 'Dispatched in breathable luxury suit bag with wooden contour hanger'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Specifications, Detailed Overview, Verified Reviews */}
      <div className="pt-8 border-t border-stone-200">
        <div className="flex items-center gap-6 border-b border-stone-200 pb-px">
          <button
            onClick={() => setActiveTab('specs')}
            className={`pb-4 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'specs'
                ? 'border-stone-950 text-stone-950'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            Fabric & Tailoring Specifications
          </button>
          <button
            onClick={() => setActiveTab('description')}
            className={`pb-4 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'description'
                ? 'border-stone-950 text-stone-950'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            Sartorial Story & Fit Notes
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-4 text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'reviews'
                ? 'border-stone-950 text-stone-950'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <span>Client Endorsements</span>
            <span className="text-xs bg-stone-100 px-2 py-0.5 rounded-full text-stone-600">
              {reviews.length}
            </span>
          </button>
        </div>

        {/* Tab 1: Technical Specifications */}
        {activeTab === 'specs' && (
          <div className="py-8 max-w-4xl">
            <h3 className="text-base font-bold text-stone-900 mb-4">
              Garment Composition, Origin & Weave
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
                  <p className="text-sm text-stone-500">
                    Detailed fabric composition is cataloged by our tailoring atelier.
                  </p>
                );
              }

              return (
                <div className="rounded-2xl border border-stone-200 overflow-hidden divide-y divide-stone-100 bg-white">
                  {specList.map((item, idx) => (
                    <div
                      key={idx}
                      className={`grid grid-cols-1 sm:grid-cols-3 p-4 text-xs ${
                        idx % 2 === 0 ? 'bg-stone-50/50' : 'bg-white'
                      }`}
                    >
                      <span className="font-bold text-stone-700 sm:col-span-1">{item.key}</span>
                      <span className="text-stone-600 sm:col-span-2 mt-1 sm:mt-0 font-medium">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* Tab 2: Full Description */}
        {activeTab === 'description' && (
          <div className="py-8 max-w-3xl space-y-4">
            <h3 className="text-base font-serif font-bold text-stone-900">Craftsmanship & Design Notes</h3>
            <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line font-serif">
              {product.description || product.shortDescription}
            </p>
          </div>
        )}

        {/* Tab 3: Customer Reviews */}
        {activeTab === 'reviews' && (
          <div className="py-8 max-w-4xl space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-stone-100 border border-stone-200">
              <div className="flex items-center gap-4">
                <div className="text-4xl font-serif font-black text-stone-900">
                  {product.rating?.toFixed(1) || '4.9'}
                </div>
                <div>
                  <RatingStars rating={product.rating || 4.9} size="md" />
                  <p className="text-xs text-stone-500 mt-1">Based on {reviews.length} verified sartorial reviews</p>
                </div>
              </div>

              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="btn-primary text-xs py-2.5 px-4"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Write an Endorsement</span>
              </button>
            </div>

            {/* Review Submission Form */}
            {showReviewForm && (
              <form onSubmit={handleSubmitReview} className="p-6 rounded-2xl bg-white border border-stone-300 shadow-md space-y-4">
                <h4 className="font-bold text-stone-900 text-sm">Review this Garment</h4>
                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1">Your Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="p-1 text-amber-400 hover:scale-110 transition-transform"
                      >
                        <Star className={`w-6 h-6 ${star <= reviewRating ? 'fill-amber-400' : 'text-stone-200'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1">Headline</label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Impeccable shoulder drape and luxurious linen feel"
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-stone-700 block mb-1">Detailed Fit & Quality Feedback</label>
                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe how the piece fits, fabric texture, and comfort..."
                    className="input-field"
                    required
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="px-4 py-2 rounded-xl text-xs text-stone-600 hover:bg-stone-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="btn-primary text-xs py-2 px-5"
                  >
                    {reviewSubmitting ? 'Publishing...' : 'Submit Endorsement'}
                  </button>
                </div>
              </form>
            )}

            {/* Reviews List */}
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-5 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <RatingStars rating={rev.rating} size="sm" />
                      <h5 className="font-bold text-stone-900 text-sm">{rev.title}</h5>
                    </div>
                    <span className="text-xs text-stone-400">{formatDate(rev.date)}</span>
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed">{rev.comment}</p>

                  <div className="pt-2 flex items-center gap-2 text-[11px] text-stone-500">
                    <span className="font-semibold text-stone-800">{rev.userName}</span>
                    {rev.verified && (
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        • <CheckCircle2 className="w-3 h-3" /> Verified Purchase
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Related Products Showcase */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <div className="pt-12 border-t border-stone-200">
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-800">
              COMPLETE THE ENSEMBLE
            </span>
            <h3 className="text-2xl font-serif font-black text-stone-900 mt-1">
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


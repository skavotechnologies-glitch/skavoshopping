import React, { useEffect, useState } from 'react';
import { useWishlistStore } from '../../store/useWishlistStore';
import { productApi } from '../../services/api';
import ProductCard from '../../components/products/ProductCard';
import EmptyState from '../../components/common/EmptyState';
import { ProductCardSkeleton } from '../../components/common/Skeleton';
import { Heart } from 'lucide-react';

export default function WishlistPage() {
  const { items: wishlistIds } = useWishlistStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    productApi
      .getProducts({ size: 50 })
      .then((res) => {
        if (!isMounted) return;
        const allProds = Array.isArray(res) ? res : (Array.isArray(res?.content) ? res.content : []);
        const favorited = allProds.filter((p) => wishlistIds.includes(p.id));
        setProducts(favorited);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [wishlistIds]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <EmptyState
          icon={Heart}
          title="Your Wishlist is Empty"
          description="Save pieces you love by tapping the heart icon on any blazer, shirt, or footwear."
          actionText="Discover Menswear"
          actionLink="/shop"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-black text-stone-900 tracking-tight">
          Saved Wishlist ({products.length})
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Your bookmarked sartorial essentials and tailored pieces.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}


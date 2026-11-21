import React, { useState, useEffect } from 'react';
import HeroSection from './HeroSection';
import CategoryGrid from './CategoryGrid';
import ProductShowcaseSection from './ProductShowcaseSection';
import BrandShowcase from './BrandShowcase';
import WhyChooseUsSection from './WhyChooseUsSection';
import { productApi } from '../../services/api';
import { Sparkles, Flame, Tag, Clock } from 'lucide-react';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [dealProducts, setDealProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      productApi.getFeatured(),
      productApi.getBestSellers(),
      productApi.getDeals(),
      productApi.getNewArrivals(),
    ])
      .then(([featured, best, deals, arrivals]) => {
        if (!isMounted) return;
        setFeaturedProducts(featured || []);
        setBestSellers(best || []);
        setDealProducts(deals || []);
        setNewArrivals(arrivals || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching home products', err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-4 pb-12">
      {/* 1. Hero Banner */}
      <HeroSection />

      {/* 2. Hardware Categories */}
      <CategoryGrid />

      {/* 3. Featured Flagships */}
      <ProductShowcaseSection
        title="Curated Sartorial Highlights"
        subtitle="Handpicked menswear essentials, luxury Italian wool blazers, and artisanal footwear."
        tag="CURATED MENSWEAR"
        icon={Sparkles}
        products={featuredProducts}
        loading={loading}
        viewAllLink="/shop?featured=true"
      />

      {/* 4. Special Deals Section */}
      <div className="bg-gradient-to-b from-amber-50/50 to-transparent py-4 my-6">
        <ProductShowcaseSection
          title="Seasonal Lookbook Exclusives"
          subtitle="Private client privileges and bespoke wardrobe savings on core essentials."
          tag="SEASONAL PRIVILEGE"
          icon={Tag}
          products={dealProducts}
          loading={loading}
          viewAllLink="/shop?deals=true"
        />
      </div>

      {/* 5. Best Sellers */}
      <ProductShowcaseSection
        title="Gentlemen's Bestsellers"
        subtitle="Timeless sartorial staples chosen by discerning gentlemen across the country."
        tag="BEST SELLERS"
        icon={Flame}
        products={bestSellers}
        loading={loading}
        viewAllLink="/shop?sort=rating,desc"
      />

      {/* 6. Why Choose Us */}
      <WhyChooseUsSection />

      {/* 7. New Arrivals */}
      <ProductShowcaseSection
        title="New Season Arrivals"
        subtitle="Fresh cuts and premium weaves just unveiled from our tailoring workshop."
        tag="NEW ARRIVALS"
        icon={Clock}
        products={newArrivals}
        loading={loading}
        viewAllLink="/shop?newArrivals=true"
      />

      {/* 8. Authorized Brands */}
      <BrandShowcase />
    </div>
  );
}


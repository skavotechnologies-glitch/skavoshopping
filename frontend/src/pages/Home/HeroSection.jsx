import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, Crown } from 'lucide-react';
import { bannerApi } from '../../services/api';
import { INITIAL_BANNERS } from '../../services/mockData';
import { formatCurrency } from '../../utils/formatters';

export default function HeroSection() {
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    bannerApi
      .getBanners()
      .then((data) => {
        const bannerList = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
        let heroSlides = bannerList.map((b) => ({
          id: b.id,
          tag: b.badgeText || 'AUTUMN / WINTER 2026',
          title: b.subtitle || 'Bespoke Sartorial Elegance',
          headline: b.title || 'Masterclass in Men\'s Tailoring',
          description: b.subtitle || 'Handcrafted wool blazers, Normandy French linen, and artisanal leather footwear tailored for discerning gentlemen.',
          price: b.price || (b.title?.includes('Suit') ? 34999 : b.title?.includes('Linen') ? 4999 : 14999),
          originalPrice: b.originalPrice || 39999,
          imageUrl: b.imageUrl,
          linkUrl: b.linkUrl || '/shop',
          badge: b.badgeText || 'Exclusive Drop',
          ctaPrimary: 'Explore Lookbook',
          ctaSecondary: 'View Collection',
          active: b.active !== false,
        }));

        if (heroSlides.length === 0) {
          heroSlides = INITIAL_BANNERS.filter((b) => b.type === 'PROMOTIONAL_HERO');
        }

        setSlides(heroSlides);
        setIsLoading(false);
      })
      .catch((e) => {
        console.warn('Using default hero promotional slides', e);
        setSlides(INITIAL_BANNERS.filter((b) => b.type === 'PROMOTIONAL_HERO'));
        setIsLoading(false);
      });
  }, []);

  // Auto rotate slides every 6 seconds
  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  if (isLoading || slides.length === 0) {
    return (
      <div className="w-full bg-stone-900 text-white min-h-[520px] rounded-3xl mx-auto my-6 max-w-7xl animate-pulse" />
    );
  }

  const slide = slides[currentSlide];

  return (
    <section className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-6">
      <div className="relative rounded-3xl overflow-hidden bg-white text-zinc-950 shadow-2xl shadow-yellow-500/10 min-h-[460px] sm:min-h-[500px] lg:min-h-[560px] flex items-center border-2 border-yellow-300">
        {/* Subtle Yellow ambient glow on pure White background */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-yellow-300/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-yellow-200/25 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 w-full px-4 py-8 pb-20 sm:px-10 sm:py-12 lg:px-16 lg:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Text Content */}
          <div className="lg:col-span-7 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id + '-tag'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-2"
              >
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-zinc-950 text-yellow-400 shadow-md">
                  <Sparkles className="w-3.5 h-3.5" />
                  {slide.tag || 'AUTUMN / WINTER 2026'}
                </span>
                {slide.badge && (
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-yellow-400 text-black border border-yellow-500/40">
                    {slide.badge}
                  </span>
                )}
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id + '-title'}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="space-y-3"
              >
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tight leading-[1.1] text-zinc-950">
                  {slide.headline}
                </h1>
                <p className="text-base sm:text-lg text-zinc-700 max-w-xl font-normal leading-relaxed">
                  {slide.description}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Price Preview & CTA buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {slide.price && (
                <div className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-2xl border-2 border-zinc-900 shadow-sm">
                  <span className="text-xs text-zinc-500 block uppercase font-bold">Starting from</span>
                  <span className="text-2xl font-black text-zinc-950">
                    {formatCurrency(slide.price)}
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <Link
                  to={slide.linkUrl || '/shop'}
                  className="px-6 py-3.5 rounded-xl text-sm font-bold text-yellow-400 bg-zinc-950 hover:bg-zinc-800 shadow-lg flex items-center justify-center transition-all flex-1 sm:flex-initial"
                >
                  <span>{slide.ctaPrimary || 'Explore Lookbook'}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>

                <Link
                  to="/shop"
                  className="px-5 py-3.5 rounded-xl text-sm font-bold text-black bg-yellow-400 hover:bg-yellow-300 border border-yellow-500/40 transition-all text-center flex-1 sm:flex-initial shadow-sm"
                >
                  View Wardrobe
                </Link>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 flex flex-wrap items-center gap-3 sm:gap-6 text-xs text-zinc-700 font-semibold border-t border-yellow-300/70">
              <span className="flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-zinc-950 fill-yellow-400 shrink-0" />
                100% Fine Natural Fibers
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-zinc-950 fill-yellow-400 shrink-0" />
                Complimentary Alterations &amp; Try at Home
              </span>
            </div>
          </div>

          {/* Right Product Imagery */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id + '-image'}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.5 }}
                className="relative w-full max-w-sm sm:max-w-md aspect-[3/4] rounded-3xl overflow-hidden bg-white border-4 border-zinc-950 shadow-2xl group"
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.headline}
                  className="w-full h-full object-cover object-top filter brightness-100 group-hover:scale-105 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Slide navigation controls */}
        {slides.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:bottom-6 sm:right-6 z-20 flex items-center gap-2 bg-zinc-950/90 backdrop-blur-md p-1.5 rounded-2xl border border-yellow-400/40">
            <button
              onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
              className="p-2 rounded-xl text-zinc-300 hover:text-yellow-400 hover:bg-zinc-900 transition-colors"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex gap-1.5 px-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    currentSlide === idx ? 'w-6 bg-yellow-400' : 'w-2 bg-zinc-600'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
            <button
              onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              className="p-2 rounded-xl text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Next slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}


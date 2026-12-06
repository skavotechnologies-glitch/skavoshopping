import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryApi } from '../../services/api';
import {
  Shirt,
  Scissors,
  Layers,
  Sparkles,
  Watch,
  Crown,
  Footprints,
  Compass,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';

const ICON_MAP = {
  Shirt: Shirt,
  Scissors: Scissors,
  Layers: Layers,
  Sparkles: Sparkles,
  Watch: Watch,
  Crown: Crown,
  Footprints: Footprints,
  Compass: Compass,
  ShoppingBag: ShoppingBag,
};

export default function CategoryGrid() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryApi
      .getCategories()
      .then((data) => {
        const list = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
        setCategories(list);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setCategories([]);
        setLoading(false);
      });
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <span className="text-xs font-bold text-yellow-400 uppercase tracking-widest">
            SARTORIAL WARDROBE
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-black text-white mt-1">
            Shop by Collection
          </h2>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-yellow-400 hover:text-yellow-300 group"
        >
          <span>Explore All Collections</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-36 bg-zinc-900 rounded-3xl animate-pulse border border-zinc-800" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((category) => {
            const IconComponent = ICON_MAP[category.icon] || Shirt;
            return (
              <Link
                key={category.id}
                to={`/shop?category=${category.slug}`}
                className="group relative bg-zinc-900/90 rounded-3xl p-5 border border-zinc-800 hover:border-yellow-400 hover:bg-zinc-900 hover:shadow-xl hover:shadow-yellow-400/10 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-black text-yellow-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-yellow-400 group-hover:text-black transition-all duration-300 border border-yellow-400/25">
                    <IconComponent className="w-6 h-6 stroke-[1.8]" />
                  </div>
                  <span className="text-[11px] font-bold text-zinc-500 group-hover:text-yellow-400 transition-colors">
                    {category.productCount || 8}+
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-white text-sm group-hover:text-yellow-400 transition-colors leading-tight">
                    {category.name}
                  </h3>
                  <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">
                    {category.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

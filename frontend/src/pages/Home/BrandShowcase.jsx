import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { brandApi } from '../../services/api';

export default function BrandShowcase() {
  const [brands, setBrands] = useState([]);

  useEffect(() => {
    brandApi
      .getBrands()
      .then((data) => {
        const list = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
        setBrands(list);
      })
      .catch((e) => console.error(e));
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-xs font-bold text-yellow-400 uppercase tracking-widest">
          HERITAGE HOUSES &amp; LABELS
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif font-black text-white mt-1">
          Featured Sartorial Brands
        </h2>
        <p className="text-sm text-zinc-400 mt-2">
          Authentic collections curated in partnership with renowned global tailoring &amp; menswear houses.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            to={`/shop?brand=${brand.slug}`}
            className="group bg-zinc-900/90 rounded-2xl p-6 border border-zinc-800 hover:border-yellow-400 hover:shadow-xl hover:shadow-yellow-400/10 transition-all flex flex-col items-center justify-center text-center gap-3"
          >
            <div className="w-12 h-12 rounded-xl bg-black flex items-center justify-center text-yellow-400 font-serif font-black text-xl group-hover:scale-110 group-hover:bg-yellow-400 group-hover:text-black transition-all border border-yellow-400/25">
              {brand.name.charAt(0)}
            </div>
            <div>
              <h4 className="font-bold text-white text-sm group-hover:text-yellow-400 transition-colors">
                {brand.name}
              </h4>
              <span className="text-[11px] text-zinc-400">Official Partner</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

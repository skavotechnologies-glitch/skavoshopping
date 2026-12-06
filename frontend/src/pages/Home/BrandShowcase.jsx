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
        <span className="text-xs font-black text-yellow-600 uppercase tracking-widest">
          HERITAGE HOUSES &amp; LABELS
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif font-black text-zinc-950 mt-1">
          Featured Sartorial Brands
        </h2>
        <p className="text-sm text-zinc-600 mt-2">
          Authentic collections curated in partnership with renowned global tailoring &amp; menswear houses.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            to={`/shop?brand=${brand.slug}`}
            className="group bg-white rounded-2xl p-6 border border-yellow-200 hover:border-zinc-950 hover:bg-yellow-50/70 hover:shadow-xl transition-all flex flex-col items-center justify-center text-center gap-3"
          >
            <div className="w-12 h-12 rounded-xl bg-yellow-400 flex items-center justify-center text-black font-serif font-black text-xl group-hover:scale-110 group-hover:bg-zinc-950 group-hover:text-yellow-400 transition-all shadow-sm">
              {brand.name.charAt(0)}
            </div>
            <div>
              <h4 className="font-bold text-zinc-950 text-sm group-hover:text-yellow-700 transition-colors">
                {brand.name}
              </h4>
              <span className="text-[11px] text-zinc-500">Official Partner</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

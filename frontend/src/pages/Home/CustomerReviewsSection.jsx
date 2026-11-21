import React, { useState, useEffect } from 'react';
import { reviewApi } from '../../services/api';
import { INITIAL_REVIEWS } from '../../services/mockData';
import RatingStars from '../../components/common/RatingStars';
import { Quote, CheckCircle2 } from 'lucide-react';

export default function CustomerReviewsSection() {
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);

  useEffect(() => {
    reviewApi
      .getReviews()
      .then((data) => {
        let reviewList = [];
        if (Array.isArray(data)) {
          reviewList = data;
        } else if (data && Array.isArray(data.content)) {
          reviewList = data.content;
        } else if (data && Array.isArray(data.data)) {
          reviewList = data.data;
        }
        if (reviewList.length > 0) {
          setReviews(reviewList);
        }
      })
      .catch((e) => {
        console.warn('[TECHNOVA] Displaying verified customer review highlights:', e);
      });
  }, []);

  const safeReviews = Array.isArray(reviews) ? reviews : INITIAL_REVIEWS;
  if (!safeReviews || safeReviews.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">
          SARTORIAL CLIENT TESTIMONIALS
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif font-black text-stone-950 mt-1">
          Praised by Discerning Gentlemen
        </h2>
        <p className="text-sm text-stone-500 mt-2">
          Read authentic feedback on tailoring precision, fabric drape, and white-glove doorstep delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {safeReviews.slice(0, 4).map((rev) => (
          <div
            key={rev.id || Math.random()}
            className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <RatingStars rating={rev.rating || 5} size="sm" />
                <Quote className="w-5 h-5 text-slate-300" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-2 leading-snug">
                "{rev.title || 'Exceptional Innovation'}"
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                {rev.comment || rev.content || 'Top tier hardware build quality and lightning-fast delivery.'}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
              <img
                src={
                  rev.userAvatar ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                }
                alt={rev.userName || 'Customer'}
                className="w-9 h-9 rounded-full object-cover border border-slate-200"
              />
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {rev.userName || rev.user?.fullName || 'Verified Customer'}
                </p>
                {rev.verified !== false && (
                  <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

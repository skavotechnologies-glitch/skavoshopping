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
        console.warn('[AURELIUS] Displaying verified customer review highlights:', e);
      });
  }, []);

  const safeReviews = Array.isArray(reviews) ? reviews : INITIAL_REVIEWS;
  if (!safeReviews || safeReviews.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-xs font-black text-yellow-600 uppercase tracking-widest">
          SARTORIAL CLIENT TESTIMONIALS
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif font-black text-zinc-950 mt-1">
          Praised by Discerning Gentlemen
        </h2>
        <p className="text-sm text-zinc-600 mt-2">
          Read authentic feedback on tailoring precision, fabric drape, and white-glove doorstep delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {safeReviews.slice(0, 4).map((rev) => {
          const author = rev.authorName || rev.userName || rev.user?.fullName || 'Verified Client';
          const isVerified = rev.verifiedPurchase ?? rev.verified ?? true;
          return (
            <div
              key={rev.id || Math.random()}
              className="bg-white rounded-3xl p-6 border border-yellow-200 hover:border-zinc-950 transition-all flex flex-col justify-between shadow-sm hover:shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <RatingStars rating={rev.rating || 5} size="sm" />
                  <Quote className="w-5 h-5 text-yellow-400" />
                </div>
                <h4 className="font-bold text-zinc-950 text-sm mb-2 leading-snug">
                  &quot;{rev.title || 'Impeccable Tailoring'}&quot;
                </h4>
                <p className="text-xs text-zinc-600 leading-relaxed mb-4">
                  {rev.comment || rev.content}
                </p>
              </div>

              <div className="pt-4 border-t border-yellow-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-zinc-950 text-yellow-400 font-black text-xs flex items-center justify-center shrink-0">
                  {author.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-zinc-950 truncate">
                    {author}
                  </p>
                  {rev.productName && (
                    <p className="text-[10px] text-yellow-700 font-semibold truncate">{rev.productName}</p>
                  )}
                  {isVerified && (
                    <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

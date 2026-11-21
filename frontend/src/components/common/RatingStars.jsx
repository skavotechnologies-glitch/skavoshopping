import React from 'react';
import { Star, StarHalf } from 'lucide-react';

export default function RatingStars({ rating = 0, reviewCount = null, size = 'sm', showValue = false }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.4;
  const emptyStars = Math.max(0, 5 - fullStars - (hasHalf ? 1 : 0));

  const sizeClass = size === 'xs' ? 'w-3 h-3' : size === 'md' ? 'w-4 h-4' : size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5';

  return (
    <div className="flex items-center gap-1.5 text-amber-400">
      <div className="flex items-center" aria-label={`Rating: ${rating} out of 5 stars`}>
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className={`${sizeClass} fill-amber-400 text-amber-400`} />
        ))}
        {hasHalf && (
          <div className="relative">
            <Star className={`${sizeClass} text-slate-200 fill-slate-200`} />
            <div className="absolute inset-0 overflow-hidden w-[50%]">
              <Star className={`${sizeClass} fill-amber-400 text-amber-400`} />
            </div>
          </div>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} className={`${sizeClass} text-slate-200 fill-slate-100`} />
        ))}
      </div>

      {showValue && (
        <span className="text-xs font-semibold text-slate-700 ml-0.5">
          {rating.toFixed(1)}
        </span>
      )}

      {reviewCount !== null && (
        <span className="text-xs text-slate-500 font-normal">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}


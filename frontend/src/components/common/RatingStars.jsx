import React from 'react';
import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, reviewCount = null, size = 'sm', showValue = false }) {
  const numericRating = Number(rating) || 0;
  const fullStars = Math.floor(numericRating);
  const hasHalf = numericRating % 1 >= 0.4;
  const emptyStars = Math.max(0, 5 - fullStars - (hasHalf ? 1 : 0));

  const sizeClass = size === 'xs' ? 'w-3 h-3' : size === 'md' ? 'w-4 h-4' : size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5';

  return (
    <div className="flex items-center gap-1.5 text-yellow-400">
      <div className="flex items-center" aria-label={`Rating: ${numericRating} out of 5 stars`}>
        {[...Array(fullStars)].map((_, i) => (
          <Star key={`full-${i}`} className={`${sizeClass} fill-yellow-400 text-yellow-400`} />
        ))}
        {hasHalf && (
          <div className="relative">
            <Star className={`${sizeClass} text-zinc-700 fill-zinc-800`} />
            <div className="absolute inset-0 overflow-hidden w-[50%]">
              <Star className={`${sizeClass} fill-yellow-400 text-yellow-400`} />
            </div>
          </div>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <Star key={`empty-${i}`} className={`${sizeClass} text-zinc-700 fill-zinc-800`} />
        ))}
      </div>

      {showValue && (
        <span className="text-xs font-bold text-zinc-100 ml-0.5">
          {numericRating.toFixed(1)}
        </span>
      )}

      {reviewCount !== null && (
        <span className="text-xs text-zinc-400 font-normal">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}

/**
 * @fileoverview Aggregate rating summary card and 5-star distribution breakdown
 * for marketplace community reviews.
 */

import { StarRating } from './StarRating';

interface MarketplaceRatingDistributionProps {
  readonly avgRating: number;
  readonly totalRatings: number;
  readonly distribution: Record<string, number>;
}

export function MarketplaceRatingDistribution({
  avgRating,
  totalRatings,
  distribution,
}: MarketplaceRatingDistributionProps) {
  return (
    <div className="p-4 rounded-xl bg-app/60 border border-subtle flex flex-col md:flex-row items-center gap-6">
      {/* Big Score Card */}
      <div className="flex flex-col items-center justify-center text-center sm:min-w-[140px] shrink-0">
        <div className="text-[34px] font-bold text-primary leading-none tracking-tight">
          {avgRating > 0 ? avgRating.toFixed(1) : '—'}
        </div>
        <div className="mt-2">
          <StarRating value={avgRating} readOnly size={18} />
        </div>
        <span className="text-[11px] text-muted mt-1">
          {totalRatings > 0
            ? `Based on ${totalRatings} review${totalRatings > 1 ? 's' : ''}`
            : 'No reviews yet'}
        </span>
      </div>

      {/* 5-to-1 Star Distribution Bars */}
      <div className="flex-1 w-full space-y-1.5 border-t md:border-t-0 md:border-l border-subtle pt-4 md:pt-0 md:pl-6">
        {[5, 4, 3, 2, 1].map((stars) => {
          const count = distribution[String(stars)] ?? 0;
          const percentage =
            totalRatings > 0 ? Math.round((count / totalRatings) * 100) : 0;

          return (
            <div key={stars} className="flex items-center gap-2 text-[12px]">
              <span className="w-6 text-right font-medium text-secondary">
                {stars}★
              </span>
              <div className="flex-1 h-2 rounded-full bg-raised overflow-hidden">
                <div
                  className="h-full bg-amber-400 rounded-full transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-10 text-right font-mono text-[11px] text-muted">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

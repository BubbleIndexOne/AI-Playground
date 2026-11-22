import { Star } from 'lucide-react';
import { useState } from 'react';

interface StarRatingProps {
  readonly value: number;
  readonly onChange?: (rating: number) => void;
  readonly max?: number;
  readonly size?: number;
  readonly readOnly?: boolean;
  readonly className?: string;
}

export function StarRating({
  value,
  onChange,
  max = 5,
  size = 16,
  readOnly = false,
  className = '',
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const displayValue = hoverValue !== null ? hoverValue : value;

  return (
    <div
      className={`inline-flex items-center gap-1 select-none ${className}`}
      role={readOnly ? 'img' : 'radiogroup'}
      aria-label={`${value} out of ${max} stars`}
    >
      {Array.from({ length: max }, (_, index) => {
        const starNumber = index + 1;
        const isFilled = starNumber <= Math.round(displayValue);

        if (readOnly) {
          return (
            <Star
              key={starNumber}
              size={size}
              className={`shrink-0 transition-colors ${
                isFilled
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-subtle/50 fill-transparent'
              }`}
              aria-hidden="true"
            />
          );
        }

        return (
          <button
            key={starNumber}
            type="button"
            role="radio"
            aria-checked={starNumber === value}
            aria-label={`${starNumber} star${starNumber > 1 ? 's' : ''}`}
            onClick={() => onChange?.(starNumber)}
            onMouseEnter={() => setHoverValue(starNumber)}
            onMouseLeave={() => setHoverValue(null)}
            className="p-0.5 rounded hover:scale-110 active:scale-95 transition-transform cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <Star
              size={size}
              className={`shrink-0 transition-colors ${
                isFilled
                  ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                  : 'text-muted/40 fill-transparent hover:text-amber-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

interface RatingBadgeProps {
  readonly ratingAvg: number;
  readonly ratingCount?: number;
  readonly size?: 'sm' | 'md';
  readonly showEmpty?: boolean;
  readonly className?: string;
}

export function RatingBadge({
  ratingAvg,
  ratingCount,
  size = 'sm',
  showEmpty = false,
  className = '',
}: RatingBadgeProps) {
  if (!showEmpty && (!ratingCount || ratingCount === 0)) {
    return null;
  }

  const iconSize = size === 'sm' ? 11 : 13;
  const textSize = size === 'sm' ? 'text-[11px]' : 'text-[12px]';

  return (
    <div
      className={`inline-flex items-center gap-1 font-medium text-amber-400 ${textSize} ${className}`}
      title={`${ratingAvg.toFixed(1)} average rating across ${ratingCount ?? 0} review(s)`}
    >
      <Star size={iconSize} className="fill-amber-400 shrink-0" />
      <span>{ratingAvg > 0 ? ratingAvg.toFixed(1) : '—'}</span>
      {typeof ratingCount === 'number' && (
        <span className="text-muted font-normal">({ratingCount})</span>
      )}
    </div>
  );
}

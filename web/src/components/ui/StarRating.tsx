import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  readonly?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

export function StarRating({
  rating,
  maxRating = 5,
  size = 'md',
  readonly = true,
  onChange,
  className,
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const sizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
    xl: 'w-9 h-9',
  };

  const activeRating = hoverRating !== null ? hoverRating : rating;

  return (
    <div
      className={cn('flex items-center gap-1', className)}
      onMouseLeave={() => !readonly && setHoverRating(null)}
    >
      {Array.from({ length: maxRating }).map((_, i) => {
        const starValue = i + 1;
        const filled = starValue <= activeRating;

        return (
          <button
            key={i}
            type="button"
            disabled={readonly}
            onClick={() => !readonly && onChange?.(starValue)}
            onMouseEnter={() => !readonly && setHoverRating(starValue)}
            aria-label={`Rate ${starValue} out of ${maxRating} stars`}
            className={cn(
              'transition-all duration-150 focus:outline-none',
              readonly
                ? 'cursor-default'
                : 'cursor-pointer hover:scale-110 active:scale-95 focus:ring-2 focus:ring-accent/40 rounded',
            )}
          >
            <Star
              className={cn(
                sizeClasses[size],
                'transition-colors duration-150',
                filled
                  ? 'fill-amber-400 text-amber-400 drop-shadow-sm'
                  : 'fill-slate-100 text-slate-300 dark:fill-slate-800 dark:text-slate-600',
              )}
            />
          </button>
        );
      })}
    </div>
  );
}


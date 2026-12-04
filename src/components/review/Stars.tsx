'use client';

import { StarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Five stars, read-only, with the rating as text for screen readers. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`${rating} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon
          key={n}
          className={cn('size-4', n <= Math.round(rating) ? 'fill-current text-amber-800' : 'text-gray-300')}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

const WORDS = ['', 'Mala', 'Regular', 'Buena', 'Muy buena', 'Excelente'];

/** Pick 1–5 stars: radio buttons drawn as stars, so the keyboard works as usual. */
export function StarPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">Calificación</legend>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer rounded-md p-1 focus-within:ring-2 focus-within:ring-primary/40">
            <input
              type="radio"
              name="rating"
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="sr-only"
            />
            <StarIcon
              className={cn('size-8 transition-colors', n <= value ? 'fill-current text-amber-800' : 'text-gray-300')}
              aria-hidden="true"
            />
            <span className="sr-only">
              {n} {n === 1 ? 'estrella' : 'estrellas'}
            </span>
          </label>
        ))}
        <span className="ml-2 text-sm font-medium text-ink-soft">{WORDS[value]}</span>
      </div>
    </fieldset>
  );
}

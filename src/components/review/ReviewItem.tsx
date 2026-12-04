'use client';

import { Stars } from '@/components/review/Stars';
import type { Review } from '@/lib/sitters';

const month = new Intl.DateTimeFormat('es-CL', { month: 'long', year: 'numeric' });

export function reviewMonth(date: string | null): string {
  return date ? month.format(new Date(`${date}T12:00:00`)) : '';
}

/** One review: stars, who and when (month only), the comment and the sitter's answer. */
export default function ReviewItem({ review, sitterName }: { review: Review; sitterName?: string }) {
  return (
    <article className="space-y-2 border-b border-line pb-4 last:border-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Stars rating={review.rating} />
        <span className="text-sm font-medium text-ink">
          {review.ownerName ?? 'Dueño'}
          {review.petName ? ` · ${review.petName}` : ''}
        </span>
        <span className="text-xs text-gray-500">{reviewMonth(review.createdAt)}</span>
      </div>
      {review.comment && <p className="text-[15px] leading-relaxed whitespace-pre-line text-gray-700">{review.comment}</p>}
      {review.sitterReply && (
        <div className="ml-4 rounded-card border-l-2 border-primary bg-brand-50 px-3 py-2">
          <p className="text-xs font-medium text-ink-soft">Respuesta de {sitterName ?? 'el cuidador'}</p>
          <p className="text-sm whitespace-pre-line text-gray-700">{review.sitterReply}</p>
        </div>
      )}
    </article>
  );
}

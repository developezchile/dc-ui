'use client';

import { useState } from 'react';
import { MessageSquareReplyIcon, StarIcon } from 'lucide-react';
import Modal from '@/components/Modal';
import ReviewItem from '@/components/review/ReviewItem';
import { StarPicker } from '@/components/review/Stars';
import Spinner from '@/components/Spinner';
import { fieldClass } from '@/components/sitter/fields';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Booking } from '@/lib/bookings';
import { reviewApi } from '@/lib/sitters';

/**
 * The review part of a finished booking: the owner rates it (once, for 30 days), both see it, and
 * the sitter answers it once.
 */
export default function BookingReview({ booking, onChange }: { booking: Booking; onChange: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reply, setReply] = useState('');
  const [replying, setReplying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const review = booking.review;
  const sitter = booking.role === 'SITTER';

  if (!review && !booking.canReview) return null;

  const run = async (action: () => Promise<unknown>, done: () => void) => {
    setBusy(true);
    setError('');
    try {
      await action();
      await onChange();
      done();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent className="space-y-3">
        <h2 className="font-semibold text-ink">{sitter ? 'Reseña del dueño' : 'Tu reseña'}</h2>
        {review ? (
          <>
            <ReviewItem review={{ ...review, ownerName: sitter ? review.ownerName : 'Tú' }} sitterName={booking.sitterName} />
            {review.hidden && (
              <p className="text-xs text-muted-foreground">
                Esta reseña está oculta por moderación{review.hiddenReason ? `: ${review.hiddenReason}` : ''}.
              </p>
            )}
            {sitter && !review.sitterReply && !replying && (
              <Button variant="outline" size="sm" onClick={() => setReplying(true)}>
                <MessageSquareReplyIcon />
                Responder
              </Button>
            )}
            {sitter && replying && (
              <form
                className="space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(() => reviewApi.reply(review.id, reply), () => setReplying(false));
                }}
              >
                <label htmlFor="reply" className="text-sm font-medium text-ink">
                  Tu respuesta (pública, solo una vez)
                </label>
                <textarea
                  id="reply"
                  className={fieldClass}
                  rows={3}
                  maxLength={1000}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={busy || !reply.trim()}>
                    {busy && <Spinner />}
                    Publicar respuesta
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setReplying(false)}>
                    Cancelar
                  </Button>
                </div>
              </form>
            )}
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-soft">
              ¿Cómo le fue a {booking.petName} con {booking.sitterName}? Tu opinión ayuda a otros dueños a elegir.
            </p>
            <Button onClick={() => setOpen(true)}>
              <StarIcon />
              Calificar
            </Button>
          </div>
        )}
        {error && !open && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>

      <Modal isOpen={open} onClose={() => setOpen(false)} title={`Califica a ${booking.sitterName}`} error={open ? error : ''}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => reviewApi.create(booking.id, rating, comment), () => setOpen(false));
          }}
        >
          <StarPicker value={rating} onChange={setRating} />
          <div className="space-y-1.5">
            <label htmlFor="comment" className="text-sm font-medium text-ink">
              Cuéntanos más (opcional)
            </label>
            <textarea
              id="comment"
              className={fieldClass}
              rows={4}
              maxLength={1000}
              placeholder={`¿Cómo cuidó a ${booking.petName}? ¿Te mantuvo al tanto?`}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Se publica en su perfil con tu nombre de pila. Solo se puede calificar una vez.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy || rating === 0}>
              {busy && <Spinner />}
              Publicar reseña
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}

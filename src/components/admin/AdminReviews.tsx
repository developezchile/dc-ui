'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Modal from '@/components/Modal';
import Spinner from '@/components/Spinner';
import { Input } from '@/components/ui/input';
import { Stars } from '@/components/review/Stars';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { reviewApi, type Review } from '@/lib/sitters';

/** Moderation: hide a review (it stops counting in the sitter's average) or show it again. */
export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<number | null>(null);
  const [hiding, setHiding] = useState<Review | null>(null);
  const [reason, setReason] = useState('');

  const load = useCallback(() => {
    reviewApi
      .adminList()
      .then(setReviews)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const toggle = async (r: Review) => {
    setBusy(r.id);
    setError('');
    try {
      await (r.hidden ? reviewApi.show(r.id) : reviewApi.hide(r.id, reason));
      setHiding(null);
      setReason('');
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (reviews === null && !error) return <Spinner />;
  return (
    <div className="space-y-3">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {reviews && reviews.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Aún no hay reseñas.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Calificación</TableHead>
              <TableHead>Comentario</TableHead>
              <TableHead>Reserva</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews?.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="whitespace-nowrap tabular-nums">{r.createdAt}</TableCell>
                <TableCell>
                  <Stars rating={r.rating} />
                </TableCell>
                <TableCell className="max-w-md">
                  <p className="text-sm whitespace-pre-line">{r.comment ?? '—'}</p>
                  {r.sitterReply && <p className="mt-1 text-xs text-muted-foreground">Respuesta: {r.sitterReply}</p>}
                </TableCell>
                <TableCell>
                  <Link href={`/reservas/${r.bookingId}`} className="text-primary">
                    #{r.bookingId}
                  </Link>
                  {' · '}
                  <Link href={`/cuidadores/${r.sitterId}`} className="text-primary">
                    cuidador
                  </Link>
                </TableCell>
                <TableCell>
                  {r.hidden ? (
                    <Badge variant="destructive" title={r.hiddenReason ?? undefined}>
                      Oculta
                    </Badge>
                  ) : (
                    <Badge variant="success">Visible</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => (r.hidden ? toggle(r) : setHiding(r))}>
                    {busy === r.id && <Spinner />}
                    {r.hidden ? 'Mostrar' : 'Ocultar'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Modal isOpen={hiding !== null} onClose={() => setHiding(null)} title="Ocultar reseña">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (hiding) void toggle(hiding);
          }}
        >
          <p className="text-sm text-ink-soft">
            Deja de verse en el perfil y de contar en el promedio. Puedes volver a mostrarla.
          </p>
          <Input
            aria-label="Motivo"
            placeholder="Motivo (ej.: datos personales, lenguaje ofensivo)"
            maxLength={300}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setHiding(null)}>
              Cancelar
            </Button>
            <Button type="submit" variant="destructive" disabled={!reason.trim() || busy !== null}>
              Ocultar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

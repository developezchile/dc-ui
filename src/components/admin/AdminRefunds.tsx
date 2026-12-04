'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { REFUND_STATUS_LABEL, refundAdminApi, wallClock, type Refund } from '@/lib/bookings';
import { formatCLP } from '@/lib/sitters';

const NEEDS_ADMIN = new Set<Refund['status']>(['FAILED', 'NEEDS_MANUAL']);

/**
 * The refunds queue: the ones Mercado Pago refused or that can't go through its API come first. Retry
 * sends it again; "Devuelto a mano" closes one the admin refunded by bank transfer.
 */
export default function AdminRefunds() {
  const [refunds, setRefunds] = useState<Refund[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(() => {
    refundAdminApi
      .list()
      .then(setRefunds)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const run = async (id: number, action: (id: number) => Promise<Refund>) => {
    setBusy(id);
    setError('');
    try {
      const updated = await action(id);
      setRefunds((list) => (list ?? []).map((r) => (r.id === id ? updated : r)));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (!refunds && !error) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {refunds && refunds.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No hay reembolsos.</p>}
      {refunds && refunds.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Reserva</TableHead>
              <TableHead>Monto</TableHead>
              <TableHead>Motivo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {refunds.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="whitespace-nowrap">{wallClock(r.createdAt.slice(0, 16))}</TableCell>
                <TableCell>
                  {r.bookingId ? (
                    <Link className="text-primary hover:underline" href={`/reservas/${r.bookingId}`}>
                      #{r.bookingId}
                    </Link>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell className="font-medium">{formatCLP(r.amount)}</TableCell>
                <TableCell className="max-w-72">
                  <span className="block truncate" title={r.reason}>
                    {r.reason}
                  </span>
                  {r.lastError && (
                    <span className="block truncate text-xs text-red-700" title={r.lastError}>
                      {r.lastError}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      NEEDS_ADMIN.has(r.status) ? 'destructive' : r.status === 'SUCCEEDED' ? 'success' : 'warning'
                    }
                  >
                    {REFUND_STATUS_LABEL[r.status]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {NEEDS_ADMIN.has(r.status) && (
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => run(r.id, refundAdminApi.retry)}>
                        Reintentar
                      </Button>
                      <Button size="sm" variant="ghost" disabled={busy === r.id} onClick={() => run(r.id, refundAdminApi.markRefunded)}>
                        Devuelto a mano
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

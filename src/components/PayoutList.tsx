'use client';

import { Payout } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCLP } from '@/lib/sitters';

const STATUS_VARIANTS: Record<Payout['status'], 'warning' | 'secondary' | 'default' | 'success' | 'destructive'> = {
  PENDING_BANK_ACCOUNT: 'warning',
  PENDING: 'secondary',
  PROCESSING: 'default',
  COMPLETED: 'success',
  FAILED: 'destructive',
};

const STATUS_LABELS: Record<Payout['status'], string> = {
  PENDING_BANK_ACCOUNT: 'Sin datos de pago',
  PENDING: 'Por pagar',
  PROCESSING: 'En proceso',
  COMPLETED: 'Pagado',
  FAILED: 'Con problema',
};

interface PayoutListProps {
  payouts: Payout[];
}

export default function PayoutList({ payouts }: PayoutListProps) {
  if (payouts.length === 0) {
    return (
      <Card className="px-6 text-center text-sm text-muted-foreground">
        Aún no tienes pagos. Aparecerán aquí cuando termine un cuidado pagado.
      </Card>
    );
  }

  return (
    <Card className="py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mascota</TableHead>
            <TableHead>Monto</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Fecha</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payouts.map((payout) => (
            <TableRow key={payout.id}>
              <TableCell className="font-medium text-ink">{payout.petName ?? '—'}</TableCell>
              <TableCell className="text-ink tabular-nums">{payout.currency === 'CLP' ? formatCLP(payout.amount) : `${payout.amount} ${payout.currency}`}</TableCell>
              <TableCell>
                <Badge variant={STATUS_VARIANTS[payout.status]}>{STATUS_LABELS[payout.status]}</Badge>
                {payout.status === 'FAILED' && payout.lastErrorMessage && (
                  <p className="mt-1 text-xs text-red-600">{payout.lastErrorMessage}</p>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {new Date(payout.completedAt ?? payout.createdAt).toLocaleDateString('es-CL')}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

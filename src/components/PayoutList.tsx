'use client';

import { Payout } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const STATUS_VARIANTS: Record<Payout['status'], 'warning' | 'secondary' | 'default' | 'success' | 'destructive'> = {
  PENDING_BANK_ACCOUNT: 'warning',
  PENDING: 'secondary',
  PROCESSING: 'default',
  COMPLETED: 'success',
  FAILED: 'destructive',
};

const STATUS_LABELS: Record<Payout['status'], string> = {
  PENDING_BANK_ACCOUNT: 'Waiting for bank account',
  PENDING: 'Queued',
  PROCESSING: 'Processing',
  COMPLETED: 'Paid out',
  FAILED: 'Failed',
};

interface PayoutListProps {
  payouts: Payout[];
}

export default function PayoutList({ payouts }: PayoutListProps) {
  if (payouts.length === 0) {
    return (
      <Card className="px-6 text-center text-sm text-muted-foreground">
        No payouts yet — they show up here once an owner pays for a completed sitting.
      </Card>
    );
  }

  return (
    <Card className="py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Pet</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payouts.map((payout) => (
            <TableRow key={payout.id}>
              <TableCell className="font-medium text-ink">{payout.petName ?? '—'}</TableCell>
              <TableCell className="text-ink tabular-nums">${payout.amount} {payout.currency}</TableCell>
              <TableCell>
                <Badge variant={STATUS_VARIANTS[payout.status]}>{STATUS_LABELS[payout.status]}</Badge>
                {payout.status === 'FAILED' && payout.lastErrorMessage && (
                  <p className="mt-1 text-xs text-red-600">{payout.lastErrorMessage}</p>
                )}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {new Date(payout.completedAt ?? payout.createdAt).toLocaleDateString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

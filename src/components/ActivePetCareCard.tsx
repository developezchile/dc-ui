'use client';

import { petTypeLabel } from '@/lib/sitters';
import { useState } from 'react';
import { CalendarIcon, CheckIcon, ClockIcon, PhoneIcon, UserIcon } from 'lucide-react';
import { PetCareAssignment } from '@/lib/api';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatCLP } from '@/lib/sitters';

export const ASSIGNMENT_STATUS_LABEL: Record<PetCareAssignment['status'], string> = {
  WAITING_APPROVAL: 'Esperando aprobación',
  ACTIVE: 'Activo',
  UPCOMING: 'Próximo',
  COMPLETED: 'Terminado',
  PAID: 'Pagado',
};

/** Statuses the API can also send for direct bookings, outside the assignment type above. */
const OTHER_STATUS_LABEL: Record<string, string> = {
  REQUESTED: 'Solicitada',
  WAITING_PAYMENT: 'Esperando pago',
  ON_SITTER: 'En cuidado',
  DECLINED: 'Rechazada',
  EXPIRED: 'Vencida',
  CANCELLED: 'Cancelada',
  LOOKING_FOR_SITTER: 'Buscando cuidador',
};

interface ActivePetCareCardProps {
  assignment: PetCareAssignment;
  onMarkCompleted?: (id: number) => Promise<void>;
}

export default function ActivePetCareCard({ assignment, onMarkCompleted }: ActivePetCareCardProps) {
  const [confirming, setConfirming] = useState(false);
  const [completing, setCompleting] = useState(false);

  const statusVariants: Record<string, 'warning' | 'success' | 'default' | 'secondary'> = {
    WAITING_APPROVAL: 'warning',
    ACTIVE: 'success',
    UPCOMING: 'default',
    COMPLETED: 'secondary',
    PAID: 'success',
  };

  const formatDateRange = (start: string, end: string) => {
    const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    // Date-only strings parse as UTC midnight, which is the previous day in Chile: read them at noon.
    return `${new Date(`${start}T12:00:00`).toLocaleDateString('es-CL', opts)} - ${new Date(`${end}T12:00:00`).toLocaleDateString('es-CL', opts)}`;
  };

  const calculateDaysLeft = () => {
    const endMs = new Date(assignment.endDate).getTime();
    const nowMs = Date.now();
    return Math.ceil((endMs - nowMs) / 86400000);
  };

  const handleComplete = async () => {
    if (!onMarkCompleted) return;
    setCompleting(true);
    try {
      await onMarkCompleted(assignment.id);
    } finally {
      setCompleting(false);
      setConfirming(false);
    }
  };

  return (
    <Card className="gap-4 px-5 transition-shadow hover:shadow-lg hover:shadow-ink/5">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-100 font-display text-lg font-bold text-brand-800">
            {assignment.petName.charAt(0)}
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg font-semibold text-ink">{assignment.petName}</h3>
            <p className="truncate text-sm text-muted-foreground">
              {[assignment.petBreed, petTypeLabel(assignment.petType)].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>
        <Badge variant={statusVariants[assignment.status] ?? 'secondary'}>
          {ASSIGNMENT_STATUS_LABEL[assignment.status] ?? OTHER_STATUS_LABEL[assignment.status] ?? assignment.status}
        </Badge>
      </header>

      <dl className="space-y-1.5 text-sm text-gray-700">
        {assignment.ownerName && (
          <div className="flex items-center gap-2">
            <UserIcon className="size-4 text-ink-muted" aria-hidden="true" />
            <dt className="font-semibold">Dueño:</dt> <dd>{assignment.ownerName}</dd>
          </div>
        )}
        {assignment.ownerPhone && (
          <div className="flex items-center gap-2">
            <PhoneIcon className="size-4 text-ink-muted" aria-hidden="true" />
            <dt className="font-semibold">Contacto:</dt> <dd className="truncate">{assignment.ownerPhone}</dd>
          </div>
        )}
        <div className="flex items-center gap-2">
          <CalendarIcon className="size-4 text-ink-muted" aria-hidden="true" />
          <dt className="font-semibold">Período:</dt> <dd>{formatDateRange(assignment.startDate, assignment.endDate)}</dd>
        </div>
      </dl>

      {assignment.notes && (
        <p className="rounded-xl bg-muted p-3 text-sm text-gray-700 italic">
          &quot;{assignment.notes}&quot;
        </p>
      )}

      <footer className="flex items-center justify-between border-t border-line pt-4">
        <p className="text-ink">
          <span className="font-display text-2xl font-semibold tabular-nums">{formatCLP(assignment.dailyRate)}</span>
          <span className="text-sm text-muted-foreground">/día</span>
        </p>
        {assignment.status === 'ACTIVE' && (
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Días restantes</p>
            <p className="font-display text-xl font-semibold text-primary tabular-nums">{calculateDaysLeft()}</p>
          </div>
        )}
      </footer>

      {assignment.status === 'WAITING_APPROVAL' && (
        <Alert variant="warning">
          <ClockIcon />
          <AlertDescription>Esperando que el dueño apruebe y pague para empezar el cuidado.</AlertDescription>
        </Alert>
      )}

      {assignment.status === 'ACTIVE' && onMarkCompleted && (
        <div>
          {confirming ? (
            <div className="flex gap-2">
              <Button onClick={handleComplete} disabled={completing} className="flex-1">
                {completing && <Spinner />}
                {completing ? 'Terminando…' : 'Confirmar término'}
              </Button>
              <Button variant="outline" onClick={() => setConfirming(false)} disabled={completing}>
                Cancelar
              </Button>
            </div>
          ) : (
            <Button onClick={() => setConfirming(true)} className="w-full">
              <CheckIcon />
              Marcar como terminado
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

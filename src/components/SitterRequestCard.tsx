'use client';

import { useState } from 'react';
import { PetToCare, petsToCareApi, authApi } from '@/lib/api';
import { Notyf } from 'notyf';
import { CalendarIcon, MapPinIcon } from 'lucide-react';
import Spinner from '@/components/Spinner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatCLP } from '@/lib/sitters';


interface SitterRequestProps {
  pet: PetToCare;
  onSuccess?: () => void;
}

export default function SitterRequestCard({ pet, onSuccess }: SitterRequestProps) {
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = async () => {
    setIsApplying(true);
    try {
      const user = authApi.getUser();
      const today = new Date().toISOString().split('T')[0];
      await petsToCareApi.applyToSit(pet.petId, {
        sitterId: user?.id ?? 0,
        startDate: today,
        endDate: today,
        dailyRate: pet.dailyRate,
        totalAmount: pet.totalAmount,
        notes: '',
      });
        const notyf = new Notyf({
        duration: 3000,
        position: {
          x: 'center',
          y: 'center',
        }
      });
      notyf.success('¡Postulación enviada!');
      onSuccess?.();
    } catch (error) {
        const notyf = new Notyf({
        duration: 3000,
        position: {
          x: 'center',
          y: 'center',
        }
      });
      notyf.error('No se pudo enviar la postulación');
    } finally {
      setIsApplying(false);
    }
  };

  const {
    ownerName,
    petName,
    startDate,
    endDate,
    location,
    notes,
    dailyRate,
    totalAmount,
  } = pet;
  const initials = ownerName.slice(0, 2).toUpperCase();
  const dateRange = `${startDate} - ${endDate}`;

  return (
    <Card className="gap-4 px-5 transition-shadow hover:shadow-lg hover:shadow-ink/5">
      {/* Owner Section */}
      <div className="flex items-center gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="eyebrow">Dueño</p>
          <p className="truncate font-semibold text-ink">{ownerName}</p>
        </div>
      </div>

      {/* Pet Info Section */}
      <div className="border-b border-line pb-4">
        <p className="eyebrow mb-1">Mascota</p>
        <p className="font-display text-lg font-semibold text-ink">{petName}</p>
      </div>

      {/* Pet Details Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="eyebrow mb-1">Ubicación</p>
          <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
            <MapPinIcon className="size-3.5 text-ink-muted" aria-hidden="true" />
            {location}
          </p>
        </div>
        <div>
          <p className="eyebrow mb-1">Fechas</p>
          <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
            <CalendarIcon className="size-3.5 text-ink-muted" aria-hidden="true" />
            {dateRange}
          </p>
        </div>
      </div>

      {/* Description */}
      <div>
        <p className="eyebrow mb-1">Notas</p>
        <p className="line-clamp-3 text-sm text-gray-700">{notes}</p>
      </div>

      {/* Rate & Action */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4">
        <div>
          <p className="eyebrow mb-1">Tarifa diaria</p>
          <p className="text-ink">
            <span className="font-display text-2xl font-semibold tabular-nums">{formatCLP(dailyRate)}</span>
            <span className="text-sm text-muted-foreground">/día</span>
          </p>
          <p className="flex items-baseline gap-1.5 text-ink">
            <span className="text-sm text-muted-foreground">Total</span>
            <span className="font-display text-2xl font-semibold tabular-nums">{formatCLP(totalAmount)}</span>
          </p>
        </div>
        <Button onClick={handleApply} disabled={isApplying}>
          {isApplying && <Spinner />}
          {isApplying ? 'Postulando…' : 'Postular'}
        </Button>
      </div>
    </Card>
  );
}

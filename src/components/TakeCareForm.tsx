'use client';

import { useState } from 'react';
import { TakeCareRequest } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface TakeCareFormProps {
  petId: number;
  petName: string;
  onSubmit: (data: TakeCareRequest) => void;
  onCancel: () => void;
}

// A native <textarea> drawn like the Input component.
const textareaClass =
  'w-full min-w-0 rounded-xl border border-input bg-card px-3.5 py-2 text-base text-foreground outline-none transition-shadow duration-150 placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40 md:text-sm';

export default function TakeCareForm({ petId, petName, onSubmit, onCancel }: TakeCareFormProps) {
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    dailyRate: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      petId,
      startDate: formData.startDate,
      endDate: formData.endDate,
      dailyRate: parseFloat(formData.dailyRate),
      notes: formData.notes || undefined,
      status: 'LOOKING_FOR_SITTER',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Buscando cuidador para <span className="font-semibold text-ink">{petName}</span>
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="care-start">Fecha de inicio</Label>
          <Input
            id="care-start"
            type="date"
            required
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="care-end">Fecha de término</Label>
          <Input
            id="care-end"
            type="date"
            required
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="care-rate">Tarifa diaria ($)</Label>
        <Input
          id="care-rate"
          type="number"
          required
          min="0"
          step="0.01"
          value={formData.dailyRate}
          onChange={(e) => setFormData({ ...formData, dailyRate: e.target.value })}
          placeholder="25000"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="care-notes">Notas (opcional)</Label>
        <textarea
          id="care-notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          className={textareaClass}
          placeholder="Instrucciones o requisitos especiales…"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">Buscar cuidador</Button>
      </div>
    </form>
  );
}

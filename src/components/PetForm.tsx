'use client';

import { Pet } from '@/lib/api';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface PetFormProps {
  pet?: Pet | null;
  ownerId: number;
  onSubmit: (pet: Omit<Pet, 'petId'>) => void;
  onCancel: () => void;
}

// Native <select>/<textarea> drawn like the Input component.
const fieldClass =
  'w-full min-w-0 rounded-xl border border-input bg-card px-3.5 py-2 text-base text-foreground outline-none transition-shadow duration-150 placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40 md:text-sm';

export default function PetForm({ pet, ownerId, onSubmit, onCancel }: PetFormProps) {
  const [formData, setFormData] = useState(() => ({
    name: pet?.name ?? '',
    type: pet?.type ?? '',
    breed: pet?.breed ?? '',
    age: pet?.age ?? 0,
    weight: pet?.weight ?? 0,
    status: pet?.status ?? '',
    notes: pet?.notes ?? '',
    ownerId: pet?.ownerId ?? ownerId,
    petStatus: pet?.petStatus ?? '',
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="pet-name">Nombre</Label>
        <Input
          id="pet-name"
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pet-type">Especie</Label>
        <Input
          id="pet-type"
          type="text"
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pet-breed">Raza</Label>
        <Input
          id="pet-breed"
          type="text"
          value={formData.breed}
          onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="pet-age">Edad (años)</Label>
          <Input
            id="pet-age"
            type="number"
            min="0"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="pet-weight">Peso (kg)</Label>
          <Input
            id="pet-weight"
            type="number"
            min="0"
            step="0.1"
            value={formData.weight}
            onChange={(e) => setFormData({ ...formData, weight: Number(e.target.value) })}
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pet-status">Estado</Label>
        <select
          id="pet-status"
          value={formData.petStatus}
          onChange={(e) => setFormData({ ...formData, petStatus: e.target.value })}
          className={`${fieldClass} min-h-11`}
          required
        >
          <option value="">Elige un estado</option>
          <option value="ACTIVE">Activo</option>
          <option value="INACTIVE">Inactivo</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pet-notes">Notas</Label>
        <textarea
          id="pet-notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          className={fieldClass}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">{pet ? 'Guardar' : 'Crear'}</Button>
      </div>
    </form>
  );
}

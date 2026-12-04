'use client';

import { petTypeLabel } from '@/lib/sitters';
import { HandIcon, PawPrintIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import {Pet} from '@/lib/api';
import Spinner from '@/components/Spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const SITTER_STATUS_LABEL: Record<string, string> = {
  LOOKING_FOR_SITTER: 'Buscando cuidador',
  WAITING_APPROVAL: 'Esperando aprobación',
  REQUESTED: 'Esperando respuesta',
  WAITING_PAYMENT: 'Esperando pago',
  ON_SITTER: 'Con cuidador',
  ACTIVE: 'Con cuidador',
  COMPLETED: 'Terminado',
  PAID: 'Pagado',
  CANCELLED: 'Cancelado',
  DECLINED: 'Rechazado',
  EXPIRED: 'Vencido',
};

const PET_STATUS_LABEL: Record<string, string> = { ACTIVE: 'Activo', INACTIVE: 'Inactivo' };

interface PetTableProps {
  pets: Pet[];
  onEdit: (pet: Pet) => void;
  onDelete: (id: number) => void;
  onLookingForSitter: (id: number) => void;
  loading: boolean;
}

export default function PetTable({ pets, onEdit, onDelete, onLookingForSitter, loading }: PetTableProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner className="size-7 text-primary" />
      </div>
    );
  }

  if (pets.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <PawPrintIcon className="size-6" aria-hidden="true" />
        </span>
        <p>No hay mascotas. ¡Agrega la primera!</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Nombre</TableHead>
          <TableHead>Especie</TableHead>
          <TableHead>Raza</TableHead>
          <TableHead>Edad</TableHead>
          <TableHead>Peso</TableHead>
          <TableHead>Estado del cuidado</TableHead>
          <TableHead>Estado de la mascota</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {pets.map((pet) => (
          <TableRow key={pet.id}>
            <TableCell className="font-semibold text-ink">{pet.name}</TableCell>
            <TableCell className="text-gray-600">{petTypeLabel(pet.type)}</TableCell>
            <TableCell className="text-gray-600">{pet.breed}</TableCell>
            <TableCell className="text-gray-600">{pet.age} {pet.age === 1 ? 'año' : 'años'}</TableCell>
            <TableCell className="text-gray-600">{pet.weight} kg</TableCell>
            <TableCell>
              {pet.status ? <Badge variant="secondary">{SITTER_STATUS_LABEL[pet.status] ?? pet.status}</Badge> : null}
            </TableCell>
            <TableCell>
              {pet.petStatus ? (
                <Badge variant={pet.petStatus === 'ACTIVE' ? 'success' : 'secondary'}>{PET_STATUS_LABEL[pet.petStatus] ?? pet.petStatus}</Badge>
              ) : null}
            </TableCell>
            <TableCell>
              <div className="flex justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => pet.id && onLookingForSitter(pet.id)}
                  title="Buscar cuidador"
                  aria-label="Buscar cuidador"
                  className="text-sage-700"
                >
                  <HandIcon />
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={() => onEdit(pet)} title="Editar" aria-label="Editar">
                  <PencilIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => pet.id && onDelete(pet.id)}
                  title="Eliminar"
                  aria-label="Eliminar"
                  className="text-red-600 hover:bg-red-50 hover:text-red-800"
                >
                  <Trash2Icon />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

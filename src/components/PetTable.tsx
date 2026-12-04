'use client';

import { HandIcon, PawPrintIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import {Pet} from '@/lib/api';
import Spinner from '@/components/Spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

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
        <p>No pets found. Add your first pet!</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Name</TableHead>
          <TableHead>Species</TableHead>
          <TableHead>Breed</TableHead>
          <TableHead>Age</TableHead>
          <TableHead>Weight</TableHead>
          <TableHead>Sitter status</TableHead>
          <TableHead>Pet status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {pets.map((pet) => (
          <TableRow key={pet.id}>
            <TableCell className="font-semibold text-ink">{pet.name}</TableCell>
            <TableCell className="text-gray-600">{pet.type}</TableCell>
            <TableCell className="text-gray-600">{pet.breed}</TableCell>
            <TableCell className="text-gray-600">{pet.age} years</TableCell>
            <TableCell className="text-gray-600">{pet.weight} kg</TableCell>
            <TableCell>
              {pet.status ? <Badge variant="secondary">{pet.status}</Badge> : null}
            </TableCell>
            <TableCell>
              {pet.petStatus ? (
                <Badge variant={pet.petStatus === 'ACTIVE' ? 'success' : 'secondary'}>{pet.petStatus}</Badge>
              ) : null}
            </TableCell>
            <TableCell>
              <div className="flex justify-end gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => pet.id && onLookingForSitter(pet.id)}
                  title="Looking for Sitter"
                  aria-label="Looking for Sitter"
                  className="text-sage-700"
                >
                  <HandIcon />
                </Button>
                <Button variant="ghost" size="icon-sm" onClick={() => onEdit(pet)} title="Edit" aria-label="Edit">
                  <PencilIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => pet.id && onDelete(pet.id)}
                  title="Delete"
                  aria-label="Delete"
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

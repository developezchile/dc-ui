'use client';

import { PencilIcon, Trash2Icon, UserIcon } from 'lucide-react';
import { User } from '@/lib/api';
import Spinner from '@/components/Spinner';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface UserTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (id: number) => void;
  loading: boolean;
}

export default function UserTable({ users, onEdit, onDelete, loading }: UserTableProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner className="size-7 text-primary" />
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <UserIcon className="size-6" aria-hidden="true" />
        </span>
        <p>No hay usuarios. ¡Agrega el primero!</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Nombre</TableHead>
          <TableHead>Correo</TableHead>
          <TableHead>Teléfono</TableHead>
          <TableHead>Dirección</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell className="font-semibold text-ink">{user.name}</TableCell>
            <TableCell className="text-gray-600">{user.email}</TableCell>
            <TableCell className="text-gray-600">{user.phone}</TableCell>
            <TableCell className="text-gray-600">{user.address}</TableCell>
            <TableCell>
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="icon-sm" onClick={() => onEdit(user)} title="Editar" aria-label="Editar">
                  <PencilIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => user.id && onDelete(user.id)}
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

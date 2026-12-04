'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { userApi, User } from '@/lib/api';
import UserTable from '@/components/UserTable';
import UserForm from '@/components/UserForm';
import Modal from '@/components/Modal';
import Link from 'next/link';
import { ArrowLeftIcon, CircleAlertIcon, PlusIcon } from 'lucide-react';
import AppShell from '@/components/AppShell';
import PageSkeleton from '@/components/PageSkeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function UsersPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userApi.getAll();
      setUsers(data);
    } catch (err) {
      setError('No se pudieron cargar los usuarios. Intenta de nuevo en un momento.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUsers();
    }
  }, [fetchUsers, isAuthenticated]);

  const handleCreate = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      await userApi.delete(deletingId);
      await fetchUsers();
      setIsDeleteModalOpen(false);
      setDeletingId(null);
    } catch (err) {
      setError('No se pudo eliminar el usuario');
      console.error(err);
    }
  };

  const handleSubmit = async (userData: Omit<User, 'id'>) => {
    try {
      if (editingUser?.id) {
        await userApi.update(editingUser.id, userData);
      } else {
        await userApi.create(userData);
      }
      await fetchUsers();
      setIsModalOpen(false);
      setEditingUser(null);
    } catch (err) {
      setError(editingUser ? 'No se pudo actualizar el usuario' : 'No se pudo crear el usuario');
      console.error(err);
    }
  };

  if (authLoading) {
    return <PageSkeleton />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <AppShell
      title="Usuarios"
      subtitle="Gestión de usuarios"
      above={
        <Link
          href="/home"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full text-sm font-semibold text-gray-600 hover:text-ink"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          <span className="sr-only">Volver</span>
        </Link>
      }
      actions={
        <Button onClick={handleCreate}>
          <PlusIcon />
          Agregar usuario
        </Button>
      }
    >
      {error && (
        <Alert variant="destructive" className="mb-6">
          <CircleAlertIcon />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card className="py-0">
        <UserTable
          users={users}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
        />
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingUser(null);
        }}
        title={editingUser ? 'Editar usuario' : 'Agregar usuario'}
      >
        <UserForm
          user={editingUser}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingUser(null);
          }}
        />
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingId(null);
        }}
        title="Confirmar eliminación"
      >
        <div className="space-y-4">
          <p className="text-muted-foreground">
            ¿Seguro que quieres eliminar este usuario? Esta acción no se puede deshacer.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setDeletingId(null);
              }}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Eliminar
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { petApi, Pet, authApi } from '@/lib/api';
import PetTable from '@/components/PetTable';
import PetForm from '@/components/PetForm';
import Modal from '@/components/Modal';
import Link from 'next/link';
import { ArrowLeftIcon, CircleAlertIcon, PlusIcon } from 'lucide-react';
import AppShell from '@/components/AppShell';
import PageSkeleton from '@/components/PageSkeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function PetsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  const fetchPets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await petApi.getAll(authApi.getToken() || '');
      setPets(data);
    } catch (err) {
      setError('Failed to load pets. Make sure the API is running on localhost:8080');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchPets();
    }
  }, [fetchPets, isAuthenticated]);

  const handleCreate = () => {
    setEditingPet(null);
    setIsModalOpen(true);
  };

  const handleEdit = (pet: Pet) => {
    setEditingPet(pet);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      await petApi.delete(deletingId);
      await fetchPets();
      setIsDeleteModalOpen(false);
      setDeletingId(null);
    } catch (err) {
      setError('Failed to delete pet');
      console.error(err);
    }
  };

  const handleLookingForSitter = (id: number) => {
    console.log('Looking for sitter for pet:', id);
  };

  const handleSubmit = async (petData: Omit<Pet, 'id'>) => {
    try {
      const token = authApi.getToken() || '';
      const services: number[] = [];
      if (editingPet?.id) {
        await petApi.update(editingPet.id, petData, token, services);
      } else {
        await petApi.create(petData, token, services);
      }
      await fetchPets();
      setIsModalOpen(false);
      setEditingPet(null);
    } catch (err) {
      setError(editingPet ? 'Failed to update pet' : 'Failed to create pet');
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
      title="Pets"
      subtitle="Pet Management"
      above={
        <Link
          href="/home"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full text-sm font-semibold text-gray-600 hover:text-ink"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          <span className="sr-only">Back</span>
        </Link>
      }
      actions={
        <Button onClick={handleCreate}>
          <PlusIcon />
          Add Pet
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
        <PetTable
          pets={pets}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onLookingForSitter={handleLookingForSitter}
          loading={loading}
        />
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingPet(null);
        }}
        title={editingPet ? 'Edit Pet' : 'Add New Pet'}
      >
        <PetForm
          pet={editingPet}
          ownerId={user?.id ?? 0}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingPet(null);
          }}
        />
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingId(null);
        }}
        title="Confirm Delete"
      >
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Are you sure you want to delete this pet? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setDeletingId(null);
              }}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}

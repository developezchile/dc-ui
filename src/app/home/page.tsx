'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {petApi, Pet, authApi, petCareApi, TakeCareRequest, takeCareApi, TakeCare} from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import PetTable from '@/components/PetTable';
import PetForm from '@/components/PetForm';
import TakeCareForm from '@/components/TakeCareForm';
import PaymentModal from '@/components/PaymentModal';
import Modal from '@/components/Modal';
import { CircleAlertIcon, LayoutDashboardIcon, PlusIcon } from 'lucide-react';
import AppShell from '@/components/AppShell';
import PageSkeleton from '@/components/PageSkeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import ButtonLink from '@/components/ui/button-link';
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCLP } from '@/lib/sitters';

const ROLE_LABEL: Record<string, string> = { OWNER: 'Dueño', SITTER: 'Cuidador', ADMIN: 'Admin' };

export default function Home() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<Pet | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isTakeCareModalOpen, setIsTakeCareModalOpen] = useState(false);
  const [selectedPetForCare, setSelectedPetForCare] = useState<Pet | null>(null);
  const [activeSittings, setActiveSittings] = useState<TakeCare[]>([]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedTakeCare, setSelectedTakeCare] = useState<TakeCare | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
    if (!authLoading && isAuthenticated && user?.roles?.includes('SITTER') && !user?.roles?.includes('OWNER')) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, user, router]);

  const fetchPets = useCallback(async () => {
    if (!user?.id) return;
    try {
      const token = authApi.getToken() || '';
      setLoading(true);
      setError(null);
      const data = await petApi.getByOwner(user.id, token);
      setPets(data);
      const takeCareResults = await Promise.all(
        data.filter(p => p.id).map(p => takeCareApi.getByPet(p.id!).catch(() => []))
      );
      // A sitter applying puts the take-care in WAITING_APPROVAL — the sitting doesn't start
      // until the owner approves it by paying (see PaymentService), which flips it to ON_SITTER.
      const pendingApproval = takeCareResults.flat().filter((tc: TakeCare) => tc.status === 'WAITING_APPROVAL');
      setActiveSittings(pendingApproval);
    } catch (err) {
      setError('No se pudieron cargar las mascotas. Intenta de nuevo en un momento.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  const handleCreate = () => {
    setEditingPet(null);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleEdit = (pet: Pet) => {
    setEditingPet(pet);
    setModalError(null);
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
      setError('No se pudo eliminar la mascota');
      console.error(err);
    }
  };

  const handleLookingForSitter = (id: number) => {
    const pet = pets.find(p => p.id === id);
    if (pet) {
      setSelectedPetForCare(pet);
      setIsTakeCareModalOpen(true);
    }
  };

  const handleTakeCareSubmit = async (data: TakeCareRequest) => {
    try {
      await petCareApi.create(data);
      await fetchPets();
      setIsTakeCareModalOpen(false);
      setSelectedPetForCare(null);
    } catch (err) {
      setError('No se pudo crear la solicitud de cuidado');
      console.error(err);
    }
  };

  const handleSubmit = async (petData: Omit<Pet, 'petId'>) => {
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
      setModalError(editingPet ? 'No se pudo actualizar la mascota' : 'No se pudo crear la mascota');
    }
  };

  if (authLoading) {
    return <PageSkeleton />;
  }

  return (
    <AppShell
      title="Dos Colas"
      subtitle={
        !authLoading && user ? (
          <>Hola, {user.username}. Tu rol: {user.roles?.map((r) => ROLE_LABEL[r] ?? r).join(', ') || 'Sin roles'}</>
        ) : (
          'Gestión de mascotas'
        )
      }
      actions={
        <>
          {user?.roles?.includes('SITTER') && (
            <ButtonLink href="/dashboard" variant="outline">
              <LayoutDashboardIcon />
              Panel del cuidador
            </ButtonLink>
          )}
          {user?.roles?.includes('OWNER') && (
            <Button onClick={handleCreate}>
              <PlusIcon />
              Agregar mascota
            </Button>
          )}
        </>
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

      {activeSittings.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-xl font-semibold text-ink">
            Postulaciones de cuidadores: aprueba y paga
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeSittings.map((tc) => (
              <Card key={tc.id} className="animate-fade-up">
                <CardHeader>
                  <CardTitle>{tc.petName}</CardTitle>
                  <CardAction>
                    <Badge variant="warning">{tc.status === 'WAITING_APPROVAL' ? 'Esperando aprobación' : tc.status.replace('_', ' ')}</Badge>
                  </CardAction>
                </CardHeader>
                <CardContent className="space-y-1 text-muted-foreground">
                  <p>
                    Cuidador: <span className="font-medium text-ink">{tc.sitterName}</span>
                  </p>
                  <p>{tc.startDate} → {tc.endDate}</p>
                </CardContent>
                <CardFooter className="justify-between gap-3">
                  <span className="font-display text-lg font-bold text-primary">{formatCLP(tc.totalAmount)}</span>
                  <Button
                    size="sm"
                    onClick={() => { setSelectedTakeCare(tc); setIsPaymentModalOpen(true); }}
                  >
                    Aprobar y pagar
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingPet(null);
          setModalError(null);
        }}
        title={editingPet ? 'Editar mascota' : 'Agregar mascota'}
        error={modalError}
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
        title="Confirmar eliminación"
      >
        <div className="space-y-4">
          <p className="text-muted-foreground">
            ¿Seguro que quieres eliminar esta mascota? Esta acción no se puede deshacer.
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

      <Modal
        isOpen={isTakeCareModalOpen}
        onClose={() => {
          setIsTakeCareModalOpen(false);
          setSelectedPetForCare(null);
        }}
        title="Buscar cuidador"
      >
        {selectedPetForCare && (
          <TakeCareForm
            petId={selectedPetForCare.id!}
            petName={selectedPetForCare.name}
            onSubmit={handleTakeCareSubmit}
            onCancel={() => {
              setIsTakeCareModalOpen(false);
              setSelectedPetForCare(null);
            }}
          />
        )}
      </Modal>

      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setSelectedTakeCare(null);
        }}
        title="Resumen del pago"
      >
        {selectedTakeCare && user && (
          <PaymentModal
            takeCare={selectedTakeCare}
            userId={user.id}
            onClose={() => {
              setIsPaymentModalOpen(false);
              setSelectedTakeCare(null);
            }}
          />
        )}
      </Modal>
    </AppShell>
  );
}

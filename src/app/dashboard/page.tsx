'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { PetCareAssignment, petCareApi, takeCareApi, bankAccountApi, payoutApi, SitterBankAccount, Payout } from '@/lib/api';
import ActivePetCareCard, { ASSIGNMENT_STATUS_LABEL } from '@/components/ActivePetCareCard';
import FindPetsModal from '@/components/FindPetsModal';
import BankAccountForm from '@/components/BankAccountForm';
import PayoutList from '@/components/PayoutList';
import PayoutMethodCard from '@/components/sitter/PayoutMethodCard';
import { PawPrint } from 'lucide-react';
import AppShell from '@/components/AppShell';
import PageSkeleton from '@/components/PageSkeleton';
import Spinner from '@/components/Spinner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { cn } from '@/lib/utils';
import { Notyf } from 'notyf';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [assignments, setAssignments] = useState<PetCareAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'WAITING_APPROVAL' | 'ACTIVE' | 'UPCOMING' | 'COMPLETED' | 'PAID'>('ALL');
  const [isFindPetsModalOpen, setIsFindPetsModalOpen] = useState(false);
  const [bankAccount, setBankAccount] = useState<SitterBankAccount | null>(null);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [editingBankAccount, setEditingBankAccount] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  const loadAssignments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await petCareApi.getMyAssignments(user.id);
      setAssignments(data);
    } catch (err) {
      console.error('Failed to load assignments:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadAssignments();
  }, [loadAssignments]);

  const loadPayouts = useCallback(async () => {
    try {
      const [account, payoutList] = await Promise.all([bankAccountApi.get(), payoutApi.getMine()]);
      setBankAccount(account);
      setPayouts(payoutList);
      setEditingBankAccount(false);
    } catch (err) {
      console.error('Failed to load payout data:', err);
    }
  }, []);

  useEffect(() => {
    void loadPayouts();
  }, [loadPayouts]);

  const handleAssigned = useCallback(() => {
    setIsFindPetsModalOpen(false);
    void loadAssignments();
  }, [loadAssignments]);

  const handleMarkCompleted = useCallback(async (id: number) => {
    const notyf = new Notyf({ duration: 3000, position: { x: 'center', y: 'center' } });
    try {
      await takeCareApi.complete(id);
      notyf.success('¡Cuidado terminado!');
      void loadAssignments();
    } catch (error) {
      notyf.error(error instanceof Error ? error.message : 'No se pudo terminar el cuidado');
    }
  }, [loadAssignments]);

  const filteredAssignments = filter === 'ALL' 
    ? assignments 
    : assignments.filter(a => a.status === filter);

  const waitingApprovalCount = assignments.filter(a => a.status === 'WAITING_APPROVAL').length;
  const activeCount = assignments.filter(a => a.status === 'ACTIVE').length;
  const upcomingCount = assignments.filter(a => a.status === 'UPCOMING').length;

  if (authLoading) {
    return <PageSkeleton />;
  }

  return (
    <AppShell
      title="Panel del cuidador"
      subtitle={user ? `¡Hola de nuevo, ${user.username}!` : 'Administra tus cuidados'}
      actions={
        <Button
          variant="outline"
          size="icon"
          aria-label="Buscar mascotas"
          onClick={() => setIsFindPetsModalOpen(true)}
        >
          <PawPrint className="size-5" />
        </Button>
      }
    >
      <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatCard label="Esperando aprobación" value={waitingApprovalCount} tone={waitingApprovalCount > 0 ? 'alert' : 'default'} />
        <StatCard label="Cuidados activos" value={activeCount} />
        <StatCard label="Próximos" value={upcomingCount} />
        <StatCard label="Terminados" value={assignments.filter(a => a.status === 'COMPLETED').length} />
        <StatCard label="Pagados" value={assignments.filter(a => a.status === 'PAID').length} />
      </div>

      <div className="mb-6 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar cuidados">
        {(['ALL', 'WAITING_APPROVAL', 'ACTIVE', 'UPCOMING', 'COMPLETED', 'PAID'] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            aria-pressed={filter === status}
            className={cn(
              'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold uppercase transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              filter === status
                ? 'border-ink bg-ink text-cream'
                : 'border-transparent text-gray-700 hover:border-line hover:bg-card hover:text-ink'
            )}
          >
            {status === 'ALL' ? 'Todos' : ASSIGNMENT_STATUS_LABEL[status]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner className="size-7 text-primary" />
        </div>
      ) : filteredAssignments.length === 0 ? (
        <Card className="items-center p-12 text-center">
          <p className="mb-4 text-muted-foreground">
            {filter === 'ALL'
              ? 'Todavía no tienes cuidados.'
              : `No hay cuidados con estado «${ASSIGNMENT_STATUS_LABEL[filter]}».`}
          </p>
          <Button onClick={() => setIsFindPetsModalOpen(true)}>
            Buscar mascotas
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredAssignments.map((assignment) => (
            <ActivePetCareCard
              key={assignment.id}
              assignment={assignment}
              onMarkCompleted={handleMarkCompleted}
            />
          ))}
        </div>
      )}

      <section className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-ink">Pagos</h2>
          {bankAccount && !editingBankAccount && (
            <Button variant="link" onClick={() => setEditingBankAccount(true)}>
              Editar cuenta bancaria
            </Button>
          )}
        </div>

        <PayoutMethodCard refreshKey={bankAccount ? `${bankAccount.id}-${bankAccount.accountNumberMasked}` : 'none'} />

        {bankAccount && !editingBankAccount ? (
          <Card className="mb-6 px-4 py-3 text-sm">
            <p>
              <span className="text-muted-foreground">Cuenta bancaria: </span>
              <span className="font-semibold text-ink">
                {bankAccount.bankName ?? bankAccount.bankCode} — {bankAccount.accountNumberMasked}
              </span>
            </p>
          </Card>
        ) : (
          <div className="mb-6">
            <BankAccountForm existing={bankAccount} onSaved={() => void loadPayouts()} />
          </div>
        )}

        <PayoutList payouts={payouts} />
      </section>

      <FindPetsModal
        isOpen={isFindPetsModalOpen}
        onClose={() => setIsFindPetsModalOpen(false)}
        onAssigned={handleAssigned}
      />
    </AppShell>
  );
}

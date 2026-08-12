'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { PetCareAssignment, petCareApi, takeCareApi, bankAccountApi, payoutApi, SitterBankAccount, Payout } from '@/lib/api';
import ActivePetCareCard from '@/components/ActivePetCareCard';
import FindPetsModal from '@/components/FindPetsModal';
import BankAccountForm from '@/components/BankAccountForm';
import PayoutList from '@/components/PayoutList';
import { PawPrint, LogOut } from 'lucide-react';
import { Notyf } from 'notyf';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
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
      notyf.success('Assignment completed!');
      void loadAssignments();
    } catch (error) {
      notyf.error(error instanceof Error ? error.message : 'Failed to complete assignment');
    }
  }, [loadAssignments]);

  const filteredAssignments = filter === 'ALL' 
    ? assignments 
    : assignments.filter(a => a.status === filter);

  const waitingApprovalCount = assignments.filter(a => a.status === 'WAITING_APPROVAL').length;
  const activeCount = assignments.filter(a => a.status === 'ACTIVE').length;
  const upcomingCount = assignments.filter(a => a.status === 'UPCOMING').length;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-cream dark:bg-stone-950 flex items-center justify-center">
        <div className="h-8 w-8 border-4 border-clay-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-stone-950">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-stone-900 dark:text-white">Sitter Dashboard</h1>
              <p className="text-stone-600 dark:text-stone-400 mt-1">
                {user ? `Welcome back, ${user.username}!` : 'Manage your pet care assignments'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsFindPetsModalOpen(true)}
                className="px-4 py-2 text-stone-700 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors font-medium dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 flex items-center gap-2"
              >
                <PawPrint className="w-5 h-5" />
              </button>
              <button
                onClick={() => { logout(); router.push('/login'); }}
                className="p-2 text-stone-700 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white dark:bg-stone-900 rounded-xl p-6 border border-stone-200 dark:border-stone-800">
            <p className="text-sm text-stone-500 dark:text-stone-400">Waiting Approval</p>
            <p className="text-3xl font-bold text-amber-500 dark:text-amber-400">{waitingApprovalCount}</p>
          </div>
          <div className="bg-white dark:bg-stone-900 rounded-xl p-6 border border-stone-200 dark:border-stone-800">
            <p className="text-sm text-stone-500 dark:text-stone-400">Active Assignments</p>
            <p className="text-3xl font-bold text-pine-600 dark:text-pine-400">{activeCount}</p>
          </div>
          <div className="bg-white dark:bg-stone-900 rounded-xl p-6 border border-stone-200 dark:border-stone-800">
            <p className="text-sm text-stone-500 dark:text-stone-400">Upcoming</p>
            <p className="text-3xl font-bold text-pine-500 dark:text-pine-400">{upcomingCount}</p>
          </div>
          <div className="bg-white dark:bg-stone-900 rounded-xl p-6 border border-stone-200 dark:border-stone-800">
            <p className="text-sm text-stone-500 dark:text-stone-400">Total Completed</p>
            <p className="text-3xl font-bold text-stone-600 dark:text-stone-400">
              {assignments.filter(a => a.status === 'COMPLETED').length}
            </p>
          </div>
          <div className="bg-white dark:bg-stone-900 rounded-xl p-6 border border-stone-200 dark:border-stone-800">
            <p className="text-sm text-stone-500 dark:text-stone-400">Paid</p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {assignments.filter(a => a.status === 'PAID').length}
            </p>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          {(['ALL', 'WAITING_APPROVAL', 'ACTIVE', 'UPCOMING', 'COMPLETED', 'PAID'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium uppercase transition-colors ${
                filter === status
                  ? 'bg-clay-500 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 border-4 border-clay-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="bg-white dark:bg-stone-900 rounded-xl p-12 text-center border border-stone-200 dark:border-stone-800">
            <p className="text-stone-500 dark:text-stone-400 mb-4">
              {filter === 'ALL' 
                ? "You don't have any pet care assignments yet." 
                : `No ${filter} assignments found.`}
            </p>
            <button
              onClick={() => setIsFindPetsModalOpen(true)}
              className="inline-block px-6 py-3 bg-clay-500 text-white rounded-lg hover:bg-clay-600 transition-colors font-medium"
            >
              Find Pets to Care For
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAssignments.map((assignment) => (
              <ActivePetCareCard
                key={assignment.id}
                assignment={assignment}
                onMarkCompleted={handleMarkCompleted}
              />
            ))}
          </div>
        )}

        <div className="mt-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-stone-900 dark:text-white">Payouts</h2>
            {bankAccount && !editingBankAccount && (
              <button
                onClick={() => setEditingBankAccount(true)}
                className="text-sm text-clay-500 hover:text-clay-600 font-medium"
              >
                Edit bank account
              </button>
            )}
          </div>

          {bankAccount && !editingBankAccount ? (
            <div className="bg-white dark:bg-stone-900 rounded-xl p-4 border border-stone-200 dark:border-stone-800 mb-6 text-sm">
              <span className="text-stone-500 dark:text-stone-400">Payouts go to </span>
              <span className="text-stone-900 dark:text-white font-medium">
                {bankAccount.bankName ?? bankAccount.bankCode} — {bankAccount.accountNumberMasked}
              </span>
            </div>
          ) : (
            <div className="mb-6">
              <BankAccountForm existing={bankAccount} onSaved={() => void loadPayouts()} />
            </div>
          )}

          <PayoutList payouts={payouts} />
        </div>
      </div>
      <FindPetsModal
        isOpen={isFindPetsModalOpen}
        onClose={() => setIsFindPetsModalOpen(false)}
        onAssigned={handleAssigned}
      />
    </div>
  );
}

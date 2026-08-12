'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  adminApi,
  smtpSettingsApi,
  AdminUser,
  AdminCreateUserRequest,
  Pet,
  TakeCare,
  Payment,
  AdminBankAccount,
  Payout,
  SmtpSettings,
} from '@/lib/api';
import { PawPrint, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';

type Tab = 'users' | 'pets' | 'sittings' | 'payments' | 'bank-accounts' | 'payouts' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'users', label: 'Users' },
  { id: 'pets', label: 'Pets' },
  { id: 'sittings', label: 'Sittings' },
  { id: 'payments', label: 'Payments' },
  { id: 'bank-accounts', label: 'Bank Accounts' },
  { id: 'payouts', label: 'Payouts' },
  { id: 'settings', label: 'Email Settings' },
];

const EMPTY_SMTP_FORM = {
  provider: 'maileroo',
  host: 'smtp.maileroo.com',
  port: 587,
  username: '',
  password: '',
  startTls: true,
  fromAddress: '',
  fromName: 'Dos Colas',
  enabled: false,
};

// TakeCare PATCH expects entity enum values; the API presents ON_SITTER as ACTIVE
const TAKE_CARE_STATUSES = ['LOOKING_FOR_SITTER', 'ON_SITTER', 'COMPLETED', 'PAID', 'CANCELLED'];
const PAYMENT_STATUSES = ['PENDING', 'COMPLETED', 'FAILED'];
const PET_STATUSES = ['ACTIVE', 'INACTIVE'];

const th = 'px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400';
const td = 'px-3 py-2 text-sm text-stone-700 dark:text-stone-200 whitespace-nowrap';
const input = 'w-full px-3 py-2 rounded-lg border border-stone-300 dark:bg-stone-800 dark:border-stone-600 text-stone-900 dark:text-white text-sm focus:ring-2 focus:ring-clay-500 focus:border-transparent';
const selectCls = 'px-2 py-1 rounded border border-stone-300 bg-white dark:bg-stone-800 dark:border-stone-600 text-xs text-stone-900 dark:text-white focus:ring-1 focus:ring-clay-500';

function StatusBadge({ value }: { value?: string }) {
  const tone =
    value === 'COMPLETED' || value === 'ACTIVE' || value === 'PAID'
      ? 'bg-pine-100 text-pine-700 dark:bg-pine-900/40 dark:text-pine-300'
      : value === 'FAILED' || value === 'CANCELLED' || value === 'INACTIVE'
        ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
        : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300';
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${tone}`}>{value ?? '—'}</span>;
}

function DeleteButton({ onConfirm }: { onConfirm: () => void }) {
  const [arming, setArming] = useState(false);
  if (!arming) {
    return (
      <button onClick={() => setArming(true)} className="text-xs text-red-600 hover:text-red-500 dark:text-red-400 dark:hover:text-red-300 font-medium">
        Delete
      </button>
    );
  }
  return (
    <span className="inline-flex gap-2">
      <button onClick={onConfirm} className="text-xs px-2 py-0.5 rounded bg-red-600 text-white hover:bg-red-500 font-medium">
        Confirm
      </button>
      <button onClick={() => setArming(false)} className="text-xs text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-300">
        Cancel
      </button>
    </span>
  );
}

const EMPTY_USER_FORM = {
  username: '', email: '', password: '', firstName: '', lastName: '', phone: '', address: '',
  role: 'OWNER' as 'OWNER' | 'SITTER' | 'ADMIN',
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();

  const [tab, setTab] = useState<Tab>('users');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [sittings, setSittings] = useState<TakeCare[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [bankAccounts, setBankAccounts] = useState<AdminBankAccount[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);

  const [userForm, setUserForm] = useState(EMPTY_USER_FORM);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [showUserForm, setShowUserForm] = useState(false);
  const [savingUser, setSavingUser] = useState(false);

  const [smtpSettings, setSmtpSettings] = useState<SmtpSettings | null>(null);
  const [smtpForm, setSmtpForm] = useState(EMPTY_SMTP_FORM);
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState('');
  const [sendingTest, setSendingTest] = useState(false);

  const isAdmin = user?.roles?.includes('ADMIN') ?? false;

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/admin/login');
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  const load = useCallback(async (which: Tab) => {
    setLoading(true);
    setError(null);
    try {
      switch (which) {
        case 'users': setUsers(await adminApi.listUsers()); break;
        case 'pets': setPets(await adminApi.listPets()); break;
        case 'sittings': setSittings(await adminApi.listTakeCares()); break;
        case 'payments': setPayments(await adminApi.listPayments()); break;
        case 'bank-accounts': setBankAccounts(await adminApi.listBankAccounts()); break;
        case 'payouts': setPayouts(await adminApi.listPayouts()); break;
        case 'settings': {
          const settings = await smtpSettingsApi.get();
          setSmtpSettings(settings);
          setSmtpForm({
            provider: settings.provider || 'maileroo',
            host: settings.host || 'smtp.maileroo.com',
            port: settings.port ?? 587,
            username: settings.username || '',
            password: '',
            startTls: settings.startTls,
            fromAddress: settings.fromAddress || '',
            fromName: settings.fromName || 'Dos Colas',
            enabled: settings.enabled,
          });
          break;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAuthenticated && isAdmin) {
      void load(tab);
    }
  }, [authLoading, isAuthenticated, isAdmin, tab, load]);

  const act = async (fn: () => Promise<unknown>, successMessage: string) => {
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(successMessage);
      await load(tab);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    }
  };

  const openCreateUser = () => {
    setEditingUser(null);
    setUserForm(EMPTY_USER_FORM);
    setShowUserForm(true);
  };

  const openEditUser = (u: AdminUser) => {
    setEditingUser(u);
    setUserForm({
      username: u.username, email: u.email, password: '',
      firstName: u.firstName ?? '', lastName: u.lastName ?? '',
      phone: u.phone ?? '', address: u.address ?? '', role: 'OWNER',
    });
    setShowUserForm(true);
  };

  const submitUserForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingUser(true);
    setError(null);
    try {
      if (editingUser) {
        const { username, email, firstName, lastName, phone, address, password } = userForm;
        await adminApi.updateUser(editingUser.id, {
          username, email, firstName, lastName, phone, address,
          ...(password ? { password } : {}),
        });
        setNotice(`User ${userForm.username} updated`);
      } else {
        await adminApi.createUser(userForm as AdminCreateUserRequest);
        setNotice(`User ${userForm.username} created`);
      }
      setShowUserForm(false);
      await load('users');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save user');
    } finally {
      setSavingUser(false);
    }
  };

  const submitSmtpForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSmtp(true);
    setError(null);
    try {
      const saved = await smtpSettingsApi.save(smtpForm);
      setSmtpSettings(saved);
      setSmtpForm((f) => ({ ...f, password: '' }));
      setNotice('Email settings saved');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save email settings');
    } finally {
      setSavingSmtp(false);
    }
  };

  const sendTestEmail = async () => {
    setSendingTest(true);
    setError(null);
    setNotice(null);
    try {
      const res = await smtpSettingsApi.sendTest(testEmailAddress);
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send test email');
    } finally {
      setSendingTest(false);
    }
  };

  if (authLoading || !isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-cream dark:bg-stone-950">
      <header className="border-b border-stone-200 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-clay-500/10">
              <ShieldCheck className="h-5 w-5 text-clay-500 dark:text-clay-400" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-stone-900 dark:text-white leading-tight">Dos Colas Admin</h1>
              <p className="text-xs text-stone-500 dark:text-stone-400">Signed in as {user?.username}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => void load(tab)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-stone-600 dark:text-stone-300 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => { logout(); router.push('/admin/login'); }}
              className="flex items-center gap-2 px-3 py-2 text-sm text-stone-600 dark:text-stone-300 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <nav className="border-b border-stone-200 dark:border-stone-800 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 flex gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-clay-500 text-stone-900 dark:text-white'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-4 p-3 bg-pine-50 dark:bg-pine-900/30 border border-pine-200 dark:border-pine-800 rounded-lg text-pine-700 dark:text-pine-300 text-sm">
            {notice}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20 text-stone-500 dark:text-stone-400">
            <PawPrint className="h-6 w-6 animate-pulse mr-2" /> Loading…
          </div>
        ) : (
          <div className="bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 overflow-x-auto">

            {tab === 'users' && (
              <div>
                <div className="flex items-center justify-between p-4 border-b border-stone-200 dark:border-stone-800">
                  <p className="text-sm text-stone-500 dark:text-stone-400">{users.length} users</p>
                  <button
                    onClick={openCreateUser}
                    className="px-3 py-1.5 text-sm bg-clay-500 text-white rounded-lg hover:bg-clay-600 transition-colors font-medium"
                  >
                    New user
                  </button>
                </div>

                {showUserForm && (
                  <form onSubmit={submitUserForm} className="p-4 border-b border-stone-200 dark:border-stone-800 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input className={input} placeholder="Username" required minLength={3} value={userForm.username}
                      onChange={(e) => setUserForm({ ...userForm, username: e.target.value })} />
                    <input className={input} type="email" placeholder="Email" required value={userForm.email}
                      onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} />
                    <input className={input} type="password" required={!editingUser} minLength={6}
                      placeholder={editingUser ? 'New password (optional)' : 'Password'} value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} />
                    {!editingUser && (
                      <select className={input} value={userForm.role}
                        onChange={(e) => setUserForm({ ...userForm, role: e.target.value as typeof userForm.role })}>
                        <option value="OWNER">OWNER</option>
                        <option value="SITTER">SITTER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    )}
                    <input className={input} placeholder="First name" value={userForm.firstName}
                      onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })} />
                    <input className={input} placeholder="Last name" value={userForm.lastName}
                      onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })} />
                    <input className={input} placeholder="Phone" value={userForm.phone}
                      onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })} />
                    <input className={input} placeholder="Address" value={userForm.address}
                      onChange={(e) => setUserForm({ ...userForm, address: e.target.value })} />
                    <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
                      <button type="submit" disabled={savingUser}
                        className="px-4 py-2 text-sm bg-clay-500 text-white rounded-lg hover:bg-clay-600 font-medium disabled:opacity-50">
                        {savingUser ? 'Saving…' : editingUser ? 'Update user' : 'Create user'}
                      </button>
                      <button type="button" onClick={() => setShowUserForm(false)}
                        className="px-4 py-2 text-sm text-stone-600 dark:text-stone-300 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800">
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <table className="w-full">
                  <thead className="border-b border-stone-200 dark:border-stone-800">
                    <tr>
                      <th className={th}>ID</th><th className={th}>Username</th><th className={th}>Email</th>
                      <th className={th}>Name</th><th className={th}>Roles</th><th className={th}>Enabled</th>
                      <th className={th}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 dark:divide-stone-800/60">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className={td}>{u.id}</td>
                        <td className={td}>{u.username}</td>
                        <td className={td}>{u.email}</td>
                        <td className={td}>{[u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}</td>
                        <td className={td}>{u.roles?.join(', ')}</td>
                        <td className={td}><StatusBadge value={u.enabled ? 'ACTIVE' : 'INACTIVE'} /></td>
                        <td className={`${td} space-x-3`}>
                          <button onClick={() => openEditUser(u)} className="text-xs text-clay-600 hover:text-clay-500 dark:text-clay-400 dark:hover:text-clay-300 font-medium">
                            Edit
                          </button>
                          {u.id !== user?.id && (
                            <DeleteButton onConfirm={() => void act(() => adminApi.deleteUser(u.id), `User ${u.username} deleted`)} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'pets' && (
              <table className="w-full">
                <thead className="border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className={th}>ID</th><th className={th}>Name</th><th className={th}>Type</th>
                    <th className={th}>Breed</th><th className={th}>Age</th><th className={th}>Owner ID</th>
                    <th className={th}>Status</th><th className={th}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800/60">
                  {pets.map((p) => (
                    <tr key={p.id}>
                      <td className={td}>{p.id}</td>
                      <td className={td}>{p.name}</td>
                      <td className={td}>{p.type || '—'}</td>
                      <td className={td}>{p.breed || '—'}</td>
                      <td className={td}>{p.age ?? '—'}</td>
                      <td className={td}>{p.ownerId ?? '—'}</td>
                      <td className={td}>
                        <select
                          className={selectCls}
                          value={p.status ?? p.petStatus ?? 'ACTIVE'}
                          onChange={(e) => p.id && void act(() => adminApi.updatePetStatus(p.id!, e.target.value), `Pet ${p.name} → ${e.target.value}`)}
                        >
                          {PET_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className={td}>
                        {p.id && <DeleteButton onConfirm={() => void act(() => adminApi.deletePet(p.id!), `Pet ${p.name} deleted`)} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'sittings' && (
              <table className="w-full">
                <thead className="border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className={th}>ID</th><th className={th}>Pet</th><th className={th}>Sitter</th>
                    <th className={th}>Dates</th><th className={th}>Total</th><th className={th}>Status</th>
                    <th className={th}>Set status</th><th className={th}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800/60">
                  {sittings.map((s) => (
                    <tr key={s.id}>
                      <td className={td}>{s.id}</td>
                      <td className={td}>{s.petName}</td>
                      <td className={td}>{s.sitterName || '—'}</td>
                      <td className={td}>{s.startDate} → {s.endDate ?? '?'}</td>
                      <td className={td}>${s.totalAmount ?? '—'}</td>
                      <td className={td}><StatusBadge value={s.status} /></td>
                      <td className={td}>
                        <select
                          className={selectCls}
                          value=""
                          onChange={(e) => e.target.value && void act(() => adminApi.updateTakeCareStatus(s.id, e.target.value), `Sitting #${s.id} → ${e.target.value}`)}
                        >
                          <option value="" disabled>Change…</option>
                          {TAKE_CARE_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </td>
                      <td className={td}>
                        <DeleteButton onConfirm={() => void act(() => adminApi.deleteTakeCare(s.id), `Sitting #${s.id} deleted`)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'payments' && (
              <table className="w-full">
                <thead className="border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className={th}>ID</th><th className={th}>Reference</th>
                    <th className={th}>Payer</th><th className={th}>Pet</th><th className={th}>Total</th>
                    <th className={th}>Status</th><th className={th}>Set status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800/60">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className={td}>{p.id}</td>
                      <td className={`${td} font-mono text-xs`}>{p.externalReference}</td>
                      <td className={td}>{p.userName?.trim() || p.userId}</td>
                      <td className={td}>{p.petName ?? '—'}</td>
                      <td className={td}>${p.totalAmount ?? p.amount} {p.currency ?? ''}</td>
                      <td className={td}><StatusBadge value={p.status} /></td>
                      <td className={td}>
                        <select
                          className={selectCls}
                          value=""
                          onChange={(e) => e.target.value && void act(() => adminApi.updatePaymentStatus(p.id, e.target.value), `Payment #${p.id} → ${e.target.value}`)}
                        >
                          <option value="" disabled>Change…</option>
                          {PAYMENT_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'bank-accounts' && (
              <table className="w-full">
                <thead className="border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className={th}>Sitter</th><th className={th}>Bank</th>
                    <th className={th}>Type</th><th className={th}>Account</th>
                    <th className={th}>RUT</th><th className={th}>Holder</th><th className={th}></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800/60">
                  {bankAccounts.map((b) => (
                    <tr key={b.id}>
                      <td className={td}>{b.username}</td>
                      <td className={td}>{b.bankName ?? b.bankCode}</td>
                      <td className={td}>{b.accountType}</td>
                      <td className={td}>{b.accountNumberMasked}</td>
                      <td className={td}>{b.rut}</td>
                      <td className={td}>{b.holderName}</td>
                      <td className={td}>
                        <DeleteButton onConfirm={() => void act(() => adminApi.deleteBankAccount(b.id), `Bank account for ${b.username} deleted`)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'payouts' && (
              <table className="w-full">
                <thead className="border-b border-stone-200 dark:border-stone-800">
                  <tr>
                    <th className={th}>ID</th><th className={th}>Pet</th><th className={th}>Sitter</th>
                    <th className={th}>Amount</th><th className={th}>Status</th>
                    <th className={th}>Attempts</th><th className={th}></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800/60">
                  {payouts.map((p) => (
                    <tr key={p.id}>
                      <td className={td}>{p.id}</td>
                      <td className={td}>{p.petName ?? '—'}</td>
                      <td className={td}>{p.sitterId}</td>
                      <td className={td}>${p.amount} {p.currency}</td>
                      <td className={td}>
                        <StatusBadge value={p.status} />
                        {p.status === 'FAILED' && p.lastErrorMessage && (
                          <p className="text-xs text-red-500 dark:text-red-400 mt-1 whitespace-normal max-w-xs">{p.lastErrorMessage}</p>
                        )}
                      </td>
                      <td className={td}>{p.attempts}</td>
                      <td className={td}>
                        {p.status === 'FAILED' && (
                          <button
                            onClick={() => void act(() => adminApi.retryPayout(p.id), `Payout #${p.id} queued for retry`)}
                            className="text-xs text-clay-500 hover:text-clay-600 font-medium"
                          >
                            Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'settings' && (
              <div className="p-6 max-w-2xl space-y-8">
                <div>
                  <h2 className="text-base font-semibold text-stone-900 dark:text-white mb-1">Outgoing email (SMTP)</h2>
                  <p className="text-sm text-stone-500 dark:text-stone-400 mb-4">
                    Used for account verification and password reset emails. Defaults are pre-filled for{' '}
                    <a href="https://maileroo.com" target="_blank" rel="noreferrer" className="text-clay-500 hover:text-clay-600 underline">
                      Maileroo
                    </a>{' '}
                    — get your username/password from the Maileroo dashboard. If disabled or unset, emails are
                    only logged on the server (fine for local dev, not for production).
                  </p>

                  <form onSubmit={submitSmtpForm} className="grid gap-3 sm:grid-cols-2">
                    <input className={input} placeholder="Provider (e.g. maileroo)" value={smtpForm.provider}
                      onChange={(e) => setSmtpForm({ ...smtpForm, provider: e.target.value })} />
                    <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300">
                      <input type="checkbox" checked={smtpForm.enabled}
                        onChange={(e) => setSmtpForm({ ...smtpForm, enabled: e.target.checked })} />
                      Enabled (send real email instead of logging)
                    </label>

                    <input className={input} placeholder="Host" required value={smtpForm.host}
                      onChange={(e) => setSmtpForm({ ...smtpForm, host: e.target.value })} />
                    <input className={input} type="number" placeholder="Port" required value={smtpForm.port}
                      onChange={(e) => setSmtpForm({ ...smtpForm, port: Number(e.target.value) })} />

                    <input className={input} placeholder="Username" value={smtpForm.username}
                      onChange={(e) => setSmtpForm({ ...smtpForm, username: e.target.value })} />
                    <input className={input} type="password"
                      placeholder={smtpSettings?.passwordSet ? 'Password (leave blank to keep current)' : 'Password'}
                      value={smtpForm.password}
                      onChange={(e) => setSmtpForm({ ...smtpForm, password: e.target.value })} />

                    <input className={input} type="email" placeholder="From address" required value={smtpForm.fromAddress}
                      onChange={(e) => setSmtpForm({ ...smtpForm, fromAddress: e.target.value })} />
                    <input className={input} placeholder="From name" value={smtpForm.fromName}
                      onChange={(e) => setSmtpForm({ ...smtpForm, fromName: e.target.value })} />

                    <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-stone-300 sm:col-span-2">
                      <input type="checkbox" checked={smtpForm.startTls}
                        onChange={(e) => setSmtpForm({ ...smtpForm, startTls: e.target.checked })} />
                      Use STARTTLS (Maileroo: on for port 587, off for port 465)
                    </label>

                    <div className="sm:col-span-2">
                      <button type="submit" disabled={savingSmtp}
                        className="px-4 py-2 text-sm bg-clay-500 text-white rounded-lg hover:bg-clay-600 font-medium disabled:opacity-50">
                        {savingSmtp ? 'Saving…' : 'Save settings'}
                      </button>
                    </div>
                  </form>
                </div>

                <div className="pt-6 border-t border-stone-200 dark:border-stone-800">
                  <h2 className="text-base font-semibold text-stone-900 dark:text-white mb-1">Send a test email</h2>
                  <p className="text-sm text-stone-500 dark:text-stone-400 mb-3">
                    Sends through whatever is currently saved above — save first if you just changed something.
                  </p>
                  <div className="flex gap-2">
                    <input className={input} type="email" placeholder="you@example.com" value={testEmailAddress}
                      onChange={(e) => setTestEmailAddress(e.target.value)} />
                    <button
                      onClick={sendTestEmail}
                      disabled={sendingTest || !testEmailAddress}
                      className="px-4 py-2 text-sm bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-700 font-medium disabled:opacity-50 whitespace-nowrap"
                    >
                      {sendingTest ? 'Sending…' : 'Send test email'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {((tab === 'users' && users.length === 0) ||
              (tab === 'pets' && pets.length === 0) ||
              (tab === 'sittings' && sittings.length === 0) ||
              (tab === 'payments' && payments.length === 0) ||
              (tab === 'bank-accounts' && bankAccounts.length === 0) ||
              (tab === 'payouts' && payouts.length === 0)) && (
              <p className="p-8 text-center text-sm text-stone-500 dark:text-stone-400">No records.</p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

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
import { PencilIcon, PlusIcon, RefreshCwIcon, RotateCcwIcon, SendIcon, Trash2Icon } from 'lucide-react';
import AppShell from '@/components/AppShell';
import Modal from '@/components/Modal';
import PageSkeleton from '@/components/PageSkeleton';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AdminRefunds from '@/components/admin/AdminRefunds';
import { cn } from '@/lib/utils';

type Tab = 'users' | 'pets' | 'sittings' | 'payments' | 'bank-accounts' | 'payouts' | 'refunds' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'users', label: 'Users' },
  { id: 'pets', label: 'Pets' },
  { id: 'sittings', label: 'Sittings' },
  { id: 'payments', label: 'Payments' },
  { id: 'bank-accounts', label: 'Bank Accounts' },
  { id: 'payouts', label: 'Payouts' },
  { id: 'refunds', label: 'Reembolsos' },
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

const selectCls =
  'min-h-11 w-full rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground outline-none transition-shadow focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40';
const selectSmCls =
  'min-h-9 rounded-full border border-input bg-card px-3 py-1 text-xs font-semibold text-foreground outline-none transition-shadow focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40';

function StatusBadge({ value }: { value?: string }) {
  const variant =
    value === 'COMPLETED' || value === 'ACTIVE' || value === 'PAID'
      ? 'success'
      : value === 'FAILED' || value === 'CANCELLED' || value === 'INACTIVE'
        ? 'destructive'
        : 'secondary';
  return <Badge variant={variant}>{value ?? '—'}</Badge>;
}

function DeleteButton({ onConfirm }: { onConfirm: () => void }) {
  const [arming, setArming] = useState(false);
  if (!arming) {
    return (
      <Button variant="ghost" size="xs" onClick={() => setArming(true)} className="text-red-600 hover:bg-red-50 hover:text-red-800">
        <Trash2Icon />
        Delete
      </Button>
    );
  }
  return (
    <span className="inline-flex gap-1.5">
      <Button variant="destructive" size="xs" onClick={onConfirm}>
        Confirm
      </Button>
      <Button variant="ghost" size="xs" onClick={() => setArming(false)}>
        Cancel
      </Button>
    </span>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

const EMPTY_USER_FORM = {
  username: '', email: '', password: '', firstName: '', lastName: '', phone: '', address: '',
  role: 'OWNER' as 'OWNER' | 'SITTER' | 'ADMIN',
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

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
    return <PageSkeleton />;
  }

  const isEmpty =
    (tab === 'users' && users.length === 0) ||
    (tab === 'pets' && pets.length === 0) ||
    (tab === 'sittings' && sittings.length === 0) ||
    (tab === 'payments' && payments.length === 0) ||
    (tab === 'bank-accounts' && bankAccounts.length === 0) ||
    (tab === 'payouts' && payouts.length === 0);

  return (
    <AppShell
      title="Dos Colas Admin"
      subtitle={<>Signed in as {user?.username}</>}
      actions={
        <Button variant="outline" onClick={() => void load(tab)}>
          <RefreshCwIcon className={cn(loading && 'animate-spin')} />
          Refresh
        </Button>
      }
      above={
        <nav aria-label="Admin sections" className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                tab === t.id
                  ? 'border-ink bg-ink text-cream'
                  : 'border-transparent text-gray-700 hover:border-line hover:bg-card hover:text-ink'
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>
      }
    >
      {error && !showUserForm && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {notice && (
        <Alert variant="success" className="mb-4">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
          <Spinner className="size-5 text-primary" /> Loading…
        </div>
      ) : (
        <Card className="gap-0 py-0">
          {tab === 'users' && (
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
                <p className="text-sm text-muted-foreground">{users.length} users</p>
                <Button size="sm" onClick={openCreateUser}>
                  <PlusIcon />
                  New user
                </Button>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead><TableHead>Username</TableHead><TableHead>Email</TableHead>
                    <TableHead>Name</TableHead><TableHead>Roles</TableHead><TableHead>Enabled</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="text-muted-foreground tabular-nums">{u.id}</TableCell>
                      <TableCell className="font-semibold text-ink">{u.username}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>{[u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}</TableCell>
                      <TableCell>
                        <span className="flex flex-wrap gap-1">
                          {u.roles?.map((r) => <Badge key={r} variant="default">{r}</Badge>)}
                        </span>
                      </TableCell>
                      <TableCell><StatusBadge value={u.enabled ? 'ACTIVE' : 'INACTIVE'} /></TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5">
                          <Button variant="ghost" size="xs" onClick={() => openEditUser(u)}>
                            <PencilIcon />
                            Edit
                          </Button>
                          {u.id !== user?.id && (
                            <DeleteButton onConfirm={() => void act(() => adminApi.deleteUser(u.id), `User ${u.username} deleted`)} />
                          )}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {tab === 'pets' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>Name</TableHead><TableHead>Type</TableHead>
                  <TableHead>Breed</TableHead><TableHead>Age</TableHead><TableHead>Owner ID</TableHead>
                  <TableHead>Status</TableHead><TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pets.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{p.id}</TableCell>
                    <TableCell className="font-semibold text-ink">{p.name}</TableCell>
                    <TableCell>{p.type || '—'}</TableCell>
                    <TableCell>{p.breed || '—'}</TableCell>
                    <TableCell>{p.age ?? '—'}</TableCell>
                    <TableCell>{p.ownerId ?? '—'}</TableCell>
                    <TableCell>
                      <select
                        aria-label={`Status of ${p.name}`}
                        className={selectSmCls}
                        value={p.status ?? p.petStatus ?? 'ACTIVE'}
                        onChange={(e) => p.id && void act(() => adminApi.updatePetStatus(p.id!, e.target.value), `Pet ${p.name} → ${e.target.value}`)}
                      >
                        {PET_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </TableCell>
                    <TableCell>
                      {p.id && <DeleteButton onConfirm={() => void act(() => adminApi.deletePet(p.id!), `Pet ${p.name} deleted`)} />}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {tab === 'sittings' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>Pet</TableHead><TableHead>Sitter</TableHead>
                  <TableHead>Dates</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead>
                  <TableHead>Set status</TableHead><TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sittings.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{s.id}</TableCell>
                    <TableCell className="font-semibold text-ink">{s.petName}</TableCell>
                    <TableCell>{s.sitterName || '—'}</TableCell>
                    <TableCell>{s.startDate} → {s.endDate ?? '?'}</TableCell>
                    <TableCell className="tabular-nums">${s.totalAmount ?? '—'}</TableCell>
                    <TableCell><StatusBadge value={s.status} /></TableCell>
                    <TableCell>
                      <select
                        aria-label={`Set status of sitting ${s.id}`}
                        className={selectSmCls}
                        value=""
                        onChange={(e) => e.target.value && void act(() => adminApi.updateTakeCareStatus(s.id, e.target.value), `Sitting #${s.id} → ${e.target.value}`)}
                      >
                        <option value="" disabled>Change…</option>
                        {TAKE_CARE_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </TableCell>
                    <TableCell>
                      <DeleteButton onConfirm={() => void act(() => adminApi.deleteTakeCare(s.id), `Sitting #${s.id} deleted`)} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {tab === 'payments' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>Reference</TableHead>
                  <TableHead>Payer</TableHead><TableHead>Pet</TableHead><TableHead>Total</TableHead>
                  <TableHead>Status</TableHead><TableHead>Set status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{p.id}</TableCell>
                    <TableCell className="font-mono text-xs">{p.externalReference}</TableCell>
                    <TableCell>{p.userName?.trim() || p.userId}</TableCell>
                    <TableCell>{p.petName ?? '—'}</TableCell>
                    <TableCell className="tabular-nums">${p.totalAmount ?? p.amount} {p.currency ?? ''}</TableCell>
                    <TableCell><StatusBadge value={p.status} /></TableCell>
                    <TableCell>
                      <select
                        aria-label={`Set status of payment ${p.id}`}
                        className={selectSmCls}
                        value=""
                        onChange={(e) => e.target.value && void act(() => adminApi.updatePaymentStatus(p.id, e.target.value), `Payment #${p.id} → ${e.target.value}`)}
                      >
                        <option value="" disabled>Change…</option>
                        {PAYMENT_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {tab === 'bank-accounts' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sitter</TableHead><TableHead>Bank</TableHead>
                  <TableHead>Type</TableHead><TableHead>Account</TableHead>
                  <TableHead>RUT</TableHead><TableHead>Holder</TableHead><TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bankAccounts.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-semibold text-ink">{b.username}</TableCell>
                    <TableCell>{b.bankName ?? b.bankCode}</TableCell>
                    <TableCell>{b.accountType}</TableCell>
                    <TableCell className="font-mono text-xs">{b.accountNumberMasked}</TableCell>
                    <TableCell>{b.rut}</TableCell>
                    <TableCell>{b.holderName}</TableCell>
                    <TableCell>
                      <DeleteButton onConfirm={() => void act(() => adminApi.deleteBankAccount(b.id), `Bank account for ${b.username} deleted`)} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {tab === 'payouts' && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead><TableHead>Pet</TableHead><TableHead>Sitter</TableHead>
                  <TableHead>Amount</TableHead><TableHead>Status</TableHead>
                  <TableHead>Attempts</TableHead><TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{p.id}</TableCell>
                    <TableCell className="font-semibold text-ink">{p.petName ?? '—'}</TableCell>
                    <TableCell>{p.sitterId}</TableCell>
                    <TableCell className="tabular-nums">${p.amount} {p.currency}</TableCell>
                    <TableCell>
                      <StatusBadge value={p.status} />
                      {p.status === 'FAILED' && p.lastErrorMessage && (
                        <p className="mt-1 max-w-xs text-xs whitespace-normal text-red-600">{p.lastErrorMessage}</p>
                      )}
                    </TableCell>
                    <TableCell className="tabular-nums">{p.attempts}</TableCell>
                    <TableCell>
                      {p.status === 'FAILED' && (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => void act(() => adminApi.retryPayout(p.id), `Payout #${p.id} queued for retry`)}
                        >
                          <RotateCcwIcon />
                          Retry
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {tab === 'refunds' && <AdminRefunds />}

          {tab === 'settings' && (
            <div className="max-w-2xl space-y-8 p-6">
              <div>
                <h2 className="mb-1 font-display text-xl font-semibold text-ink">Outgoing email (SMTP)</h2>
                <p className="mb-5 text-sm text-muted-foreground">
                  Used for account verification and password reset emails. Defaults are pre-filled for{' '}
                  <a href="https://maileroo.com" target="_blank" rel="noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">
                    Maileroo
                  </a>{' '}
                  — get your username/password from the Maileroo dashboard. If disabled or unset, emails are
                  only logged on the server (fine for local dev, not for production).
                </p>

                <form onSubmit={submitSmtpForm} className="grid gap-4 sm:grid-cols-2">
                  <Field label="Provider">
                    <Input placeholder="Provider (e.g. maileroo)" value={smtpForm.provider}
                      onChange={(e) => setSmtpForm({ ...smtpForm, provider: e.target.value })} />
                  </Field>
                  <Label className="min-h-11 self-end text-gray-700">
                    <Checkbox checked={smtpForm.enabled}
                      onCheckedChange={(checked) => setSmtpForm({ ...smtpForm, enabled: checked })} />
                    Enabled (send real email instead of logging)
                  </Label>

                  <Field label="Host">
                    <Input placeholder="Host" required value={smtpForm.host}
                      onChange={(e) => setSmtpForm({ ...smtpForm, host: e.target.value })} />
                  </Field>
                  <Field label="Port">
                    <Input type="number" placeholder="Port" required value={smtpForm.port}
                      onChange={(e) => setSmtpForm({ ...smtpForm, port: Number(e.target.value) })} />
                  </Field>

                  <Field label="Username">
                    <Input placeholder="Username" value={smtpForm.username}
                      onChange={(e) => setSmtpForm({ ...smtpForm, username: e.target.value })} />
                  </Field>
                  <Field label="Password">
                    <Input type="password"
                      placeholder={smtpSettings?.passwordSet ? 'Password (leave blank to keep current)' : 'Password'}
                      value={smtpForm.password}
                      onChange={(e) => setSmtpForm({ ...smtpForm, password: e.target.value })} />
                  </Field>

                  <Field label="From address">
                    <Input type="email" placeholder="From address" required value={smtpForm.fromAddress}
                      onChange={(e) => setSmtpForm({ ...smtpForm, fromAddress: e.target.value })} />
                  </Field>
                  <Field label="From name">
                    <Input placeholder="From name" value={smtpForm.fromName}
                      onChange={(e) => setSmtpForm({ ...smtpForm, fromName: e.target.value })} />
                  </Field>

                  <Label className="text-gray-700 sm:col-span-2">
                    <Checkbox checked={smtpForm.startTls}
                      onCheckedChange={(checked) => setSmtpForm({ ...smtpForm, startTls: checked })} />
                    Use STARTTLS (Maileroo: on for port 587, off for port 465)
                  </Label>

                  <div className="sm:col-span-2">
                    <Button type="submit" disabled={savingSmtp}>
                      {savingSmtp && <Spinner />}
                      {savingSmtp ? 'Saving…' : 'Save settings'}
                    </Button>
                  </div>
                </form>
              </div>

              <div className="border-t border-line pt-6">
                <h2 className="mb-1 font-display text-xl font-semibold text-ink">Send a test email</h2>
                <p className="mb-3 text-sm text-muted-foreground">
                  Sends through whatever is currently saved above — save first if you just changed something.
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input type="email" placeholder="you@example.com" value={testEmailAddress}
                    aria-label="Test email address"
                    onChange={(e) => setTestEmailAddress(e.target.value)} />
                  <Button
                    variant="outline"
                    onClick={sendTestEmail}
                    disabled={sendingTest || !testEmailAddress}
                  >
                    {sendingTest ? <Spinner /> : <SendIcon />}
                    {sendingTest ? 'Sending…' : 'Send test email'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {isEmpty && (
            <p className="p-10 text-center text-sm text-muted-foreground">No records.</p>
          )}
        </Card>
      )}

      <Modal
        isOpen={showUserForm}
        onClose={() => setShowUserForm(false)}
        title={editingUser ? 'Update user' : 'New user'}
        error={error}
        className="sm:max-w-xl"
      >
        <form onSubmit={submitUserForm} className="grid gap-4 sm:grid-cols-2">
          <Field label="Username">
            <Input placeholder="Username" required minLength={3} value={userForm.username}
              onChange={(e) => setUserForm({ ...userForm, username: e.target.value })} />
          </Field>
          <Field label="Email">
            <Input type="email" placeholder="Email" required value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} />
          </Field>
          <Field label="Password">
            <Input type="password" required={!editingUser} minLength={6}
              placeholder={editingUser ? 'New password (optional)' : 'Password'} value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} />
          </Field>
          {!editingUser && (
            <Field label="Role">
              <select className={selectCls} value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value as typeof userForm.role })}>
                <option value="OWNER">OWNER</option>
                <option value="SITTER">SITTER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </Field>
          )}
          <Field label="First name">
            <Input placeholder="First name" value={userForm.firstName}
              onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })} />
          </Field>
          <Field label="Last name">
            <Input placeholder="Last name" value={userForm.lastName}
              onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })} />
          </Field>
          <Field label="Phone">
            <Input placeholder="Phone" value={userForm.phone}
              onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })} />
          </Field>
          <Field label="Address">
            <Input placeholder="Address" value={userForm.address}
              onChange={(e) => setUserForm({ ...userForm, address: e.target.value })} />
          </Field>
          <div className="flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => setShowUserForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingUser}>
              {savingUser && <Spinner />}
              {savingUser ? 'Saving…' : editingUser ? 'Update user' : 'Create user'}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}

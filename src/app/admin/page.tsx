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
import { MailCheckIcon, PencilIcon, PlusIcon, RefreshCwIcon, RotateCcwIcon, SendIcon, Trash2Icon } from 'lucide-react';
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
import AdminPayouts from '@/components/admin/AdminPayouts';
import { formatCLP, petTypeLabel } from '@/lib/sitters';
import AdminRefunds from '@/components/admin/AdminRefunds';
import AdminReviews from '@/components/admin/AdminReviews';
import AdminSitterVerifications from '@/components/admin/AdminSitterVerifications';
import { cn } from '@/lib/utils';

type Tab = 'users' | 'pets' | 'sittings' | 'payments' | 'bank-accounts' | 'payouts' | 'refunds' | 'sitters' | 'reviews' | 'settings';

const TABS: { id: Tab; label: string }[] = [
  { id: 'users', label: 'Usuarios' },
  { id: 'pets', label: 'Mascotas' },
  { id: 'sittings', label: 'Cuidados' },
  { id: 'payments', label: 'Pagos' },
  { id: 'bank-accounts', label: 'Cuentas bancarias' },
  { id: 'payouts', label: 'Pagos a cuidadores' },
  { id: 'refunds', label: 'Reembolsos' },
  { id: 'sitters', label: 'Cuidadores' },
  { id: 'reviews', label: 'Reseñas' },
  { id: 'settings', label: 'Correo' },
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

// Display-only labels; the values sent to the API stay as the enum names above
const STATUS_LABELS: Record<string, string> = {
  LOOKING_FOR_SITTER: 'Buscando cuidador',
  WAITING_APPROVAL: 'Esperando aprobación',
  ON_SITTER: 'En cuidado',
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
  UPCOMING: 'Próximo',
  PENDING: 'Pendiente',
  COMPLETED: 'Completado',
  PAID: 'Pagado',
  FAILED: 'Fallido',
  CANCELLED: 'Cancelado',
};
const statusLabel = (value: string) => STATUS_LABELS[value] ?? value;

const ROLE_LABELS: Record<string, string> = { OWNER: 'Dueño', SITTER: 'Cuidador', ADMIN: 'Admin' };

const ACCOUNT_TYPE_LABELS: Record<string, string> = { checking_account: 'Cuenta corriente', sight_account: 'Cuenta vista' };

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
  return <Badge variant={variant}>{value ? statusLabel(value) : '—'}</Badge>;
}

function DeleteButton({ onConfirm }: { onConfirm: () => void }) {
  const [arming, setArming] = useState(false);
  if (!arming) {
    return (
      <Button variant="ghost" size="xs" onClick={() => setArming(true)} className="text-red-600 hover:bg-red-50 hover:text-red-800">
        <Trash2Icon />
        Eliminar
      </Button>
    );
  }
  return (
    <span className="inline-flex gap-1.5">
      <Button variant="destructive" size="xs" onClick={onConfirm}>
        Confirmar
      </Button>
      <Button variant="ghost" size="xs" onClick={() => setArming(false)}>
        Cancelar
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
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los datos');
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
      setError(err instanceof Error ? err.message : 'La operación falló');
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
        setNotice(`Usuario ${userForm.username} actualizado`);
      } else {
        await adminApi.createUser(userForm as AdminCreateUserRequest);
        setNotice(`Usuario ${userForm.username} creado`);
      }
      setShowUserForm(false);
      await load('users');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el usuario');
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
      setNotice('Configuración de correo guardada');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la configuración de correo');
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
      setError(err instanceof Error ? err.message : 'No se pudo enviar el correo de prueba');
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
    (tab === 'bank-accounts' && bankAccounts.length === 0);

  return (
    <AppShell
      title="Dos Colas Admin"
      subtitle={<>Sesión iniciada como {user?.username}</>}
      actions={
        <Button variant="outline" onClick={() => void load(tab)}>
          <RefreshCwIcon className={cn(loading && 'animate-spin')} />
          Actualizar
        </Button>
      }
      above={
        <nav aria-label="Secciones de administración" className="flex flex-wrap gap-1.5">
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
          <Spinner className="size-5 text-primary" /> Cargando…
        </div>
      ) : (
        <Card className="gap-0 py-0">
          {tab === 'users' && (
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
                <p className="text-sm text-muted-foreground">{users.length} usuarios</p>
                <Button size="sm" onClick={openCreateUser}>
                  <PlusIcon />
                  Nuevo usuario
                </Button>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead><TableHead>Nombre de usuario</TableHead><TableHead>Correo</TableHead>
                    <TableHead>Nombre</TableHead><TableHead>Roles</TableHead><TableHead>Activo</TableHead>
                    <TableHead>Correo verificado</TableHead>
                    <TableHead>Acciones</TableHead>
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
                          {u.roles?.map((r) => <Badge key={r} variant="default">{ROLE_LABELS[r] ?? r}</Badge>)}
                        </span>
                      </TableCell>
                      <TableCell><StatusBadge value={u.enabled ? 'ACTIVE' : 'INACTIVE'} /></TableCell>
                      <TableCell>
                        {u.emailVerified
                          ? <Badge variant="success">Verificado</Badge>
                          : <Badge variant="warning">Pendiente</Badge>}
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5">
                          {!u.emailVerified && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => void act(() => adminApi.verifyUserEmail(u.id), `Correo de ${u.username} verificado: ya puede iniciar sesión`)}
                            >
                              <MailCheckIcon />
                              Verificar
                            </Button>
                          )}
                          <Button variant="ghost" size="xs" onClick={() => openEditUser(u)}>
                            <PencilIcon />
                            Editar
                          </Button>
                          {u.id !== user?.id && (
                            <DeleteButton onConfirm={() => void act(() => adminApi.deleteUser(u.id), `Usuario ${u.username} eliminado`)} />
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
                  <TableHead>ID</TableHead><TableHead>Nombre</TableHead><TableHead>Tipo</TableHead>
                  <TableHead>Raza</TableHead><TableHead>Edad</TableHead><TableHead>ID del dueño</TableHead>
                  <TableHead>Estado</TableHead><TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pets.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{p.id}</TableCell>
                    <TableCell className="font-semibold text-ink">{p.name}</TableCell>
                    <TableCell>{petTypeLabel(p.type) || '—'}</TableCell>
                    <TableCell>{p.breed || '—'}</TableCell>
                    <TableCell>{p.age ?? '—'}</TableCell>
                    <TableCell>{p.ownerId ?? '—'}</TableCell>
                    <TableCell>
                      <select
                        aria-label={`Estado de ${p.name}`}
                        className={selectSmCls}
                        value={p.status ?? p.petStatus ?? 'ACTIVE'}
                        onChange={(e) => p.id && void act(() => adminApi.updatePetStatus(p.id!, e.target.value), `Mascota ${p.name} → ${statusLabel(e.target.value)}`)}
                      >
                        {PET_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
                      </select>
                    </TableCell>
                    <TableCell>
                      {p.id && <DeleteButton onConfirm={() => void act(() => adminApi.deletePet(p.id!), `Mascota ${p.name} eliminada`)} />}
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
                  <TableHead>ID</TableHead><TableHead>Mascota</TableHead><TableHead>Cuidador</TableHead>
                  <TableHead>Fechas</TableHead><TableHead>Total</TableHead><TableHead>Estado</TableHead>
                  <TableHead>Cambiar estado</TableHead><TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sittings.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{s.id}</TableCell>
                    <TableCell className="font-semibold text-ink">{s.petName}</TableCell>
                    <TableCell>{s.sitterName || '—'}</TableCell>
                    <TableCell>{s.startDate} → {s.endDate ?? '?'}</TableCell>
                    <TableCell className="tabular-nums">{s.totalAmount != null ? formatCLP(s.totalAmount) : '—'}</TableCell>
                    <TableCell><StatusBadge value={s.status} /></TableCell>
                    <TableCell>
                      <select
                        aria-label={`Cambiar estado del cuidado ${s.id}`}
                        className={selectSmCls}
                        value=""
                        onChange={(e) => e.target.value && void act(() => adminApi.updateTakeCareStatus(s.id, e.target.value), `Cuidado #${s.id} → ${statusLabel(e.target.value)}`)}
                      >
                        <option value="" disabled>Cambiar…</option>
                        {TAKE_CARE_STATUSES.map((st) => <option key={st} value={st}>{statusLabel(st)}</option>)}
                      </select>
                    </TableCell>
                    <TableCell>
                      <DeleteButton onConfirm={() => void act(() => adminApi.deleteTakeCare(s.id), `Cuidado #${s.id} eliminado`)} />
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
                  <TableHead>ID</TableHead><TableHead>Referencia</TableHead>
                  <TableHead>Pagador</TableHead><TableHead>Mascota</TableHead><TableHead>Total</TableHead>
                  <TableHead>Estado</TableHead><TableHead>Cambiar estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="text-muted-foreground tabular-nums">{p.id}</TableCell>
                    <TableCell className="font-mono text-xs">{p.externalReference}</TableCell>
                    <TableCell>{p.userName?.trim() || p.userId}</TableCell>
                    <TableCell>{p.petName ?? '—'}</TableCell>
                    <TableCell className="tabular-nums">
                      {(p.currency ?? 'CLP') === 'CLP' ? formatCLP(Number(p.totalAmount ?? p.amount)) : `${p.totalAmount ?? p.amount} ${p.currency}`}
                    </TableCell>
                    <TableCell><StatusBadge value={p.status} /></TableCell>
                    <TableCell>
                      <select
                        aria-label={`Cambiar estado del pago ${p.id}`}
                        className={selectSmCls}
                        value=""
                        onChange={(e) => e.target.value && void act(() => adminApi.updatePaymentStatus(p.id, e.target.value), `Pago #${p.id} → ${statusLabel(e.target.value)}`)}
                      >
                        <option value="" disabled>Cambiar…</option>
                        {PAYMENT_STATUSES.map((st) => <option key={st} value={st}>{statusLabel(st)}</option>)}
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
                  <TableHead>Cuidador</TableHead><TableHead>Banco</TableHead>
                  <TableHead>Tipo</TableHead><TableHead>Cuenta</TableHead>
                  <TableHead>RUT</TableHead><TableHead>Titular</TableHead><TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bankAccounts.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-semibold text-ink">{b.username}</TableCell>
                    <TableCell>{b.bankName ?? b.bankCode}</TableCell>
                    <TableCell>{ACCOUNT_TYPE_LABELS[b.accountType] ?? b.accountType}</TableCell>
                    <TableCell className="font-mono text-xs">{b.accountNumberMasked}</TableCell>
                    <TableCell>{b.rut}</TableCell>
                    <TableCell>{b.holderName}</TableCell>
                    <TableCell>
                      <DeleteButton onConfirm={() => void act(() => adminApi.deleteBankAccount(b.id), `Cuenta bancaria de ${b.username} eliminada`)} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {tab === 'payouts' && <AdminPayouts />}

          {tab === 'refunds' && <AdminRefunds />}

          {tab === 'sitters' && <AdminSitterVerifications />}

          {tab === 'reviews' && <AdminReviews />}

          {tab === 'settings' && (
            <div className="max-w-2xl space-y-8 p-6">
              <div>
                <h2 className="mb-1 font-display text-xl font-semibold text-ink">Correo saliente (SMTP)</h2>
                <p className="mb-5 text-sm text-muted-foreground">
                  Se usa para los correos de verificación de cuenta y de restablecimiento de contraseña. Los valores por defecto vienen listos para{' '}
                  <a href="https://maileroo.com" target="_blank" rel="noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">
                    Maileroo
                  </a>{' '}
                  — saca tu usuario y contraseña del panel de Maileroo. Si está desactivado o sin configurar, los correos
                  solo se registran en el servidor (sirve para desarrollo local, no para producción).
                </p>

                <form onSubmit={submitSmtpForm} className="grid gap-4 sm:grid-cols-2">
                  <Field label="Proveedor">
                    <Input placeholder="Proveedor (ej. maileroo)" value={smtpForm.provider}
                      onChange={(e) => setSmtpForm({ ...smtpForm, provider: e.target.value })} />
                  </Field>
                  <Label className="min-h-11 self-end text-gray-700">
                    <Checkbox checked={smtpForm.enabled}
                      onCheckedChange={(checked) => setSmtpForm({ ...smtpForm, enabled: checked })} />
                    Activo (envía correos reales en vez de solo registrarlos)
                  </Label>

                  <Field label="Host">
                    <Input placeholder="Host" required value={smtpForm.host}
                      onChange={(e) => setSmtpForm({ ...smtpForm, host: e.target.value })} />
                  </Field>
                  <Field label="Puerto">
                    <Input type="number" placeholder="Puerto" required value={smtpForm.port}
                      onChange={(e) => setSmtpForm({ ...smtpForm, port: Number(e.target.value) })} />
                  </Field>

                  <Field label="Nombre de usuario">
                    <Input placeholder="Nombre de usuario" value={smtpForm.username}
                      onChange={(e) => setSmtpForm({ ...smtpForm, username: e.target.value })} />
                  </Field>
                  <Field label="Contraseña">
                    <Input type="password"
                      placeholder={smtpSettings?.passwordSet ? 'Contraseña (déjala vacía para mantener la actual)' : 'Contraseña'}
                      value={smtpForm.password}
                      onChange={(e) => setSmtpForm({ ...smtpForm, password: e.target.value })} />
                  </Field>

                  <Field label="Correo remitente">
                    <Input type="email" placeholder="Correo remitente" required value={smtpForm.fromAddress}
                      onChange={(e) => setSmtpForm({ ...smtpForm, fromAddress: e.target.value })} />
                  </Field>
                  <Field label="Nombre remitente">
                    <Input placeholder="Nombre remitente" value={smtpForm.fromName}
                      onChange={(e) => setSmtpForm({ ...smtpForm, fromName: e.target.value })} />
                  </Field>

                  <Label className="text-gray-700 sm:col-span-2">
                    <Checkbox checked={smtpForm.startTls}
                      onCheckedChange={(checked) => setSmtpForm({ ...smtpForm, startTls: checked })} />
                    Usar STARTTLS (Maileroo: activado para el puerto 587, desactivado para el 465)
                  </Label>

                  <div className="sm:col-span-2">
                    <Button type="submit" disabled={savingSmtp}>
                      {savingSmtp && <Spinner />}
                      {savingSmtp ? 'Guardando…' : 'Guardar configuración'}
                    </Button>
                  </div>
                </form>
              </div>

              <div className="border-t border-line pt-6">
                <h2 className="mb-1 font-display text-xl font-semibold text-ink">Enviar un correo de prueba</h2>
                <p className="mb-3 text-sm text-muted-foreground">
                  Se envía con lo que esté guardado arriba; guarda primero si acabas de cambiar algo.
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input type="email" placeholder="tu@ejemplo.cl" value={testEmailAddress}
                    aria-label="Correo para la prueba"
                    onChange={(e) => setTestEmailAddress(e.target.value)} />
                  <Button
                    variant="outline"
                    onClick={sendTestEmail}
                    disabled={sendingTest || !testEmailAddress}
                  >
                    {sendingTest ? <Spinner /> : <SendIcon />}
                    {sendingTest ? 'Enviando…' : 'Enviar correo de prueba'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {isEmpty && (
            <p className="p-10 text-center text-sm text-muted-foreground">No hay registros.</p>
          )}
        </Card>
      )}

      <Modal
        isOpen={showUserForm}
        onClose={() => setShowUserForm(false)}
        title={editingUser ? 'Editar usuario' : 'Nuevo usuario'}
        error={error}
        className="sm:max-w-xl"
      >
        <form onSubmit={submitUserForm} className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre de usuario">
            <Input placeholder="Nombre de usuario" required minLength={3} value={userForm.username}
              onChange={(e) => setUserForm({ ...userForm, username: e.target.value })} />
          </Field>
          <Field label="Correo">
            <Input type="email" placeholder="Correo" required value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} />
          </Field>
          <Field label="Contraseña">
            <Input type="password" required={!editingUser} minLength={6}
              placeholder={editingUser ? 'Nueva contraseña (opcional)' : 'Contraseña'} value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} />
          </Field>
          {!editingUser && (
            <Field label="Rol">
              <select className={selectCls} value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value as typeof userForm.role })}>
                <option value="OWNER">{ROLE_LABELS.OWNER}</option>
                <option value="SITTER">{ROLE_LABELS.SITTER}</option>
                <option value="ADMIN">{ROLE_LABELS.ADMIN}</option>
              </select>
            </Field>
          )}
          <Field label="Nombre">
            <Input placeholder="Nombre" value={userForm.firstName}
              onChange={(e) => setUserForm({ ...userForm, firstName: e.target.value })} />
          </Field>
          <Field label="Apellido">
            <Input placeholder="Apellido" value={userForm.lastName}
              onChange={(e) => setUserForm({ ...userForm, lastName: e.target.value })} />
          </Field>
          <Field label="Teléfono">
            <Input placeholder="Teléfono" value={userForm.phone}
              onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })} />
          </Field>
          <Field label="Dirección">
            <Input placeholder="Dirección" value={userForm.address}
              onChange={(e) => setUserForm({ ...userForm, address: e.target.value })} />
          </Field>
          <div className="flex flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => setShowUserForm(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={savingUser}>
              {savingUser && <Spinner />}
              {savingUser ? 'Guardando…' : editingUser ? 'Guardar usuario' : 'Crear usuario'}
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Notyf } from 'notyf';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import AppShell from '@/components/AppShell';
import FormField from '@/components/FormField';
import PageSkeleton from '@/components/PageSkeleton';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const ROLE_LABELS: Record<string, string> = { OWNER: 'Dueño', SITTER: 'Cuidador', ADMIN: 'Admin' };

/** Mi cuenta: who is signed in and the change of their own password, for every role. */
export default function AccountPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push('/login');
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !user) return <PageSkeleton />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next.length < 6) return setError('La nueva contraseña debe tener al menos 6 caracteres');
    if (next !== repeat) return setError('Las contraseñas nuevas no coinciden');
    if (next === current) return setError('La nueva contraseña debe ser distinta de la actual');

    setSaving(true);
    try {
      await authApi.changePassword(authApi.getToken() || '', current, next);
      setCurrent('');
      setNext('');
      setRepeat('');
      new Notyf({ duration: 3000, position: { x: 'center', y: 'top' } }).success('Contraseña actualizada');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cambiar la contraseña');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell title="Mi cuenta" subtitle="Tus datos de acceso a Dos Colas">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card className="h-fit rounded-panel">
          <CardHeader>
            <CardTitle>Tu cuenta</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Usuario</dt>
                <dd className="font-semibold text-ink">{user.username}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Correo</dt>
                <dd className="font-semibold break-all text-ink">{user.email}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Rol</dt>
                <dd className="font-semibold text-ink">
                  {(user.roles ?? []).map((r) => ROLE_LABELS[r] ?? r).join(', ')}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="rounded-panel">
          <CardHeader>
            <CardTitle>Cambiar contraseña</CardTitle>
            <CardDescription>
              Te pediremos la actual para confirmar que eres tú. Te avisaremos por correo cuando cambie.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <form onSubmit={submit} className="space-y-4">
              <FormField
                label="Contraseña actual"
                name="currentPassword"
                type="password"
                value={current}
                onChange={setCurrent}
                autoComplete="current-password"
                required
              />
              <FormField
                label="Nueva contraseña"
                name="newPassword"
                type="password"
                value={next}
                onChange={setNext}
                autoComplete="new-password"
                placeholder="Mínimo 6 caracteres"
                required
              />
              <FormField
                label="Repite la nueva contraseña"
                name="repeatPassword"
                type="password"
                value={repeat}
                onChange={setRepeat}
                autoComplete="new-password"
                required
              />
              <Button type="submit" disabled={saving}>
                {saving && <Spinner />}
                {saving ? 'Guardando...' : 'Cambiar contraseña'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

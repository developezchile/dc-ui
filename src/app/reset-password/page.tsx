'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { Notyf } from 'notyf';
import AuthFrame from '@/components/AuthFrame';
import FormField from '@/components/FormField';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function ResetPasswordContent() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError('Falta el token para restablecer la contraseña.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword(token, password);
      const notyf = new Notyf({ duration: 3000, position: { x: 'center', y: 'center' } });
      notyf.success('Contraseña actualizada. Inicia sesión con tu nueva contraseña.');
      router.push('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos restablecer la contraseña');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthFrame>
        <Card className="w-full rounded-panel shadow-xl shadow-ink/5">
          <CardHeader>
            <CardTitle className="text-2xl">Dos Colas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertDescription>A este enlace le falta el token.</AlertDescription>
            </Alert>
            <p className="text-center text-sm">
              <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
                Pedir un enlace nuevo
              </Link>
            </p>
          </CardContent>
        </Card>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame>
      <Card className="w-full rounded-panel shadow-xl shadow-ink/5">
        <CardHeader>
          <CardTitle className="text-2xl">Dos Colas</CardTitle>
          <CardDescription>Elige una nueva contraseña</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              label="Nueva contraseña"
              name="password"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              placeholder="Mínimo 6 caracteres"
              required
            />
            <FormField
              label="Repite la nueva contraseña"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              placeholder="Repite tu contraseña"
              required
            />
            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Spinner />}
              {loading ? 'Actualizando...' : 'Actualizar contraseña'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </AuthFrame>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="auth-bg min-h-dvh flex-1" />}>
      <ResetPasswordContent />
    </Suspense>
  );
}

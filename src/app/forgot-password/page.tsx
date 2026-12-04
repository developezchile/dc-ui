'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MailCheckIcon } from 'lucide-react';
import { authApi } from '@/lib/api';
import AuthFrame from '@/components/AuthFrame';
import FormField from '@/components/FormField';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      // Always show the same success state, whether or not the email exists — the backend
      // response is identical either way so this can't be used to enumerate accounts.
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo salió mal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFrame>
      <Card className="w-full rounded-panel shadow-xl shadow-ink/5">
        <CardHeader>
          <CardTitle className="text-2xl">Dos Colas</CardTitle>
          <CardDescription>Restablecer contraseña</CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="space-y-4">
              <Alert variant="success">
                <MailCheckIcon />
                <AlertDescription>
                  Si ese correo existe, te enviamos un enlace para restablecer tu contraseña. Revisa tu bandeja de entrada.
                </AlertDescription>
              </Alert>
              <p className="text-center text-sm">
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Volver a iniciar sesión
                </Link>
              </p>
            </div>
          ) : (
            <>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <FormField
                  label="Correo"
                  name="email"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  autoComplete="email"
                  placeholder="tu@correo.cl"
                  required
                />
                <Button type="submit" disabled={loading} className="w-full">
                  {loading && <Spinner />}
                  {loading ? 'Enviando...' : 'Enviar enlace'}
                </Button>
              </form>
              <p className="mt-6 text-center text-sm">
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Volver a iniciar sesión
                </Link>
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </AuthFrame>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck } from 'lucide-react';
import AuthFrame from '@/components/AuthFrame';
import FormField from '@/components/FormField';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, logout } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const auth = await authApi.login(formData);
      if (!auth.roles?.includes('ADMIN')) {
        logout();
        setError('This account does not have administrator access.');
        return;
      }
      login(auth);
      router.push('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFrame>
      <Card className="w-full rounded-panel shadow-xl shadow-ink/5">
        <CardHeader className="justify-items-center text-center">
          <span className="mb-2 flex size-12 items-center justify-center rounded-full bg-brand-50">
            <ShieldCheck className="size-6 text-brand-700" />
          </span>
          <CardTitle className="text-2xl">Dos Colas Admin</CardTitle>
          <CardDescription>Restricted area — administrator sign in</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={(email) => setFormData({ ...formData, email })}
              autoComplete="email"
              placeholder="admin@doscolas.cl"
              required
            />
            <FormField
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={(password) => setFormData({ ...formData, password })}
              autoComplete="current-password"
              placeholder="••••••••"
              required
            />
            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Spinner />}
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Not an administrator?{' '}
        <Link href="/login" className="font-semibold text-primary hover:underline">Go to the regular sign in</Link>
      </p>
    </AuthFrame>
  );
}

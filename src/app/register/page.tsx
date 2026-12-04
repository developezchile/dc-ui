'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Notyf } from 'notyf';
import AuthFrame from '@/components/AuthFrame';
import FormField from '@/components/FormField';
import Spinner from '@/components/Spinner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const router = useRouter();
  const asSitter = useSearchParams().get('rol') === 'cuidador';
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [roles, setRoles] = useState<('OWNER' | 'SITTER')[]>(asSitter ? ['SITTER'] : []);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      if (roles.length === 0) {
        setError('Please select at least one role');
        setLoading(false);
        return;
      }
      const auth = await authApi.register({ username, email, password, roles });
      login(auth);
      const notyf = new Notyf({ duration: 5000, position: { x: 'center', y: 'center' } });
      notyf.success('Account created. Check your email to verify it before your next login.');
      const isOnlyOwner = auth.roles.includes('OWNER') && !auth.roles.includes('SITTER');
      router.push(isOnlyOwner ? '/home' : auth.roles.includes('SITTER') && asSitter ? '/cuidador/perfil' : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = (role: 'OWNER' | 'SITTER', checked: boolean) => {
    if (checked) {
      setRoles([...roles, role]);
    } else {
      setRoles(roles.filter(r => r !== role));
    }
  };

  return (
    <AuthFrame>
      <Card className="w-full rounded-panel shadow-xl shadow-ink/5">
        <CardHeader>
          <CardTitle className="text-2xl">Dos Colas</CardTitle>
          <CardDescription>Create your account</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              label="Username"
              name="username"
              value={username}
              onChange={setUsername}
              autoComplete="username"
              placeholder="Your username"
              required
            />
            <FormField
              label="Email"
              name="email"
              type="email"
              value={email}
              onChange={setEmail}
              autoComplete="email"
              placeholder="your@email.com"
              required
            />
            <FormField
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              placeholder="Min 6 characters"
              required
            />
            <FormField
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
              placeholder="Repeat password"
              required
            />

            <fieldset className="space-y-2">
              <legend className="mb-1.5 text-sm font-medium text-ink">Roles</legend>
              <div className="flex flex-wrap gap-3">
                {([
                  ['OWNER', 'Pet Owner'],
                  ['SITTER', 'Pet Sitter'],
                ] as const).map(([role, label]) => (
                  <Label
                    key={role}
                    className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-card px-4 font-medium has-data-checked:border-primary has-data-checked:bg-accent"
                  >
                    <Checkbox
                      checked={roles.includes(role)}
                      onCheckedChange={(checked) => toggleRole(role, checked)}
                    />
                    {label}
                  </Label>
                ))}
              </div>
            </fieldset>

            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Spinner />}
              {loading ? 'Creating account...' : 'Sign up'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
          </p>
        </CardContent>
      </Card>
    </AuthFrame>
  );
}

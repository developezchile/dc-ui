'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Notyf } from 'notyf';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [roles, setRoles] = useState<('OWNER' | 'SITTER')[]>([]);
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
      router.push(isOnlyOwner ? '/home' : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream dark:bg-stone-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl p-8 border border-stone-200 dark:border-stone-800">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-stone-900 dark:text-white">Dos Colas</h1>
            <p className="text-stone-600 dark:text-stone-400 mt-2">Create your account</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
                placeholder="Your username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
                placeholder="Min 6 characters"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-clay-500 focus:border-transparent dark:bg-stone-800 dark:border-stone-600 dark:text-white"
                placeholder="Repeat password"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Roles</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roles.includes('OWNER')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setRoles([...roles, 'OWNER']);
                      } else {
                        setRoles(roles.filter(r => r !== 'OWNER'));
                      }
                    }}
                    className="w-4 h-4 text-clay-500 focus:ring-clay-500 rounded dark:bg-stone-800 dark:border-stone-600"
                  />
                  <span className="text-stone-700 dark:text-stone-300">Pet Owner</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roles.includes('SITTER')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setRoles([...roles, 'SITTER']);
                      } else {
                        setRoles(roles.filter(r => r !== 'SITTER'));
                      }
                    }}
                    className="w-4 h-4 text-clay-500 focus:ring-clay-500 rounded dark:bg-stone-800 dark:border-stone-600"
                  />
                  <span className="text-stone-700 dark:text-stone-300">Pet Sitter</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-clay-500 text-white rounded-lg hover:bg-clay-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {loading ? 'Creating account...' : 'Sign up'}
            </button>
          </form>

          <p className="mt-6 text-center text-stone-600 dark:text-stone-400">
            Already have an account?{' '}
            <Link href="/login" className="text-clay-500 hover:text-clay-600 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

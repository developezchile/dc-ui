'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck } from 'lucide-react';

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
    <div className="min-h-screen bg-cream dark:bg-stone-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-xl p-8 border border-stone-200 dark:border-stone-800">
          <div className="text-center mb-8">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-clay-500/10">
              <ShieldCheck className="h-6 w-6 text-clay-500 dark:text-clay-400" />
            </div>
            <h1 className="text-2xl font-bold text-stone-900 dark:text-white">Dos Colas Admin</h1>
            <p className="text-stone-600 dark:text-stone-400 mt-2 text-sm">
              Restricted area — administrator sign in
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:bg-stone-800 dark:border-stone-600 dark:text-white focus:ring-2 focus:ring-clay-500 focus:border-transparent transition-colors"
                placeholder="admin@doscolas.cl"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-stone-300 dark:bg-stone-800 dark:border-stone-600 dark:text-white focus:ring-2 focus:ring-clay-500 focus:border-transparent transition-colors"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-clay-500 text-white rounded-lg hover:bg-clay-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>
        <p className="mt-6 text-center text-xs text-stone-500 dark:text-stone-400">
          Not an administrator? <a href="/login" className="text-clay-500 hover:text-clay-600 dark:text-clay-400 dark:hover:text-clay-300">Go to the regular sign in</a>
        </p>
      </div>
    </div>
  );
}

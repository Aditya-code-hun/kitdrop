'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGoogleLogin() {
    setGoogleLoading(true);
    setError('');
    const supabase = createClient();
    const callbackUrl = new URL('/auth/callback', window.location.origin);
    callbackUrl.searchParams.set('next', '/dashboard');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: callbackUrl.toString() },
    });
    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-5">
      <div className="w-full max-w-md bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
        <Link href="/" className="text-lg font-bold">Kit<span className="text-emerald-400">Drop</span></Link>
        <h1 className="mt-4 text-2xl font-bold">Welcome back</h1>
        <p className="mt-1 text-sm text-zinc-400 mb-6">Log in to manage or share your media kit.</p>

        {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>}
        <button type="button" onClick={handleGoogleLogin} disabled={googleLoading || loading}
          className="w-full py-3 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-50 text-zinc-950 font-semibold text-sm transition flex items-center justify-center gap-3">
          <span className="font-bold text-lg">G</span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
        </button>
        <div className="flex items-center gap-3 my-4 text-xs text-zinc-500"><span className="h-px flex-1 bg-zinc-800" /><span>OR</span><span className="h-px flex-1 bg-zinc-800" /></div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div><label className="block text-xs font-medium text-zinc-400 mb-1">Email</label>
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" /></div>
          <div><label className="block text-xs font-medium text-zinc-400 mb-1">Password</label>
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" /></div>
          <button type="submit" disabled={loading || googleLoading}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm transition">{loading ? 'Logging in...' : 'Log In →'}</button>
        </form>
        <p className="mt-5 text-center text-xs text-zinc-400">Don&apos;t have an account? <Link href="/signup" className="text-emerald-400 hover:underline">Create one free</Link></p>
      </div>
    </main>
  );
}

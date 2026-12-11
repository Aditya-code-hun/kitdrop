'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

function SignupForm() {
  const searchParams = useSearchParams();
  const refCode = searchParams.get('ref') || '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function handleGoogleSignup() {
    setGoogleLoading(true);
    setError('');
    const supabase = createClient();
    const callbackUrl = new URL('/auth/callback', window.location.origin);
    callbackUrl.searchParams.set('next', '/onboarding');
    if (refCode) callbackUrl.searchParams.set('ref', refCode);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: callbackUrl.toString() },
    });

    if (error) {
      setError(error.message);
      setGoogleLoading(false);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const supabase = createClient();
      const callbackUrl = new URL('/auth/callback', window.location.origin);
      callbackUrl.searchParams.set('next', '/onboarding');
      if (refCode) callbackUrl.searchParams.set('ref', refCode);

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: callbackUrl.toString() },
      });

      if (error) throw error;

      if (data.session) {
        window.location.assign('/onboarding');
        return;
      }

      setMessage('Account created. Check your email to confirm your account, then sign in to finish your creator profile.');
      setLoading(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not create your account.');
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>}
      {message && <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">{message}</div>}

      <button type="button" onClick={handleGoogleSignup} disabled={googleLoading || loading}
        className="w-full py-3 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-50 text-zinc-950 font-semibold text-sm transition flex items-center justify-center gap-3">
        <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.27 5.64c4.25-3.92 7.5-9.72 7.5-17.29Z"/>
          <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z"/>
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.27-5.64c-2.02 1.36-4.6 2.17-8.63 2.17-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
        </svg>
        {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
      </button>

      <div className="flex items-center gap-3 text-xs text-zinc-500">
        <span className="h-px flex-1 bg-zinc-800" /><span>OR CONTINUE WITH EMAIL</span><span className="h-px flex-1 bg-zinc-800" />
      </div>

      <form onSubmit={handleSignup} className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Email</label>
          <input type="email" required autoComplete="email" placeholder="you@example.com" value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Password</label>
          <input type="password" required minLength={6} autoComplete="new-password" placeholder="At least 6 characters" value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" />
        </div>
        <button type="submit" disabled={loading || googleLoading}
          className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm transition">
          {loading ? 'Creating account...' : 'Create account →'}
        </button>
      </form>
    </div>
  );
}

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
        <Link href="/" className="text-lg font-bold">Kit<span className="text-emerald-400">Drop</span></Link>
        <h1 className="mt-5 text-2xl font-bold">Create your free account</h1>
        <p className="mt-1 text-sm text-zinc-400 mb-6">Your media kit starts here. It only takes a moment.</p>
        <Suspense fallback={<div className="text-sm text-zinc-400">Loading...</div>}><SignupForm /></Suspense>
        <p className="mt-5 text-center text-xs text-zinc-400">Already have an account? <Link href="/login" className="text-emerald-400 hover:underline">Log in</Link></p>
      </div>
    </main>
  );
}

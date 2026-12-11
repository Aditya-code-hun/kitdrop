'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const NICHES = [
  'Tech & AI',
  'Finance & Education',
  'Business & SaaS',
  'Fitness & Health',
  'Fashion & Lifestyle',
  'Entertainment & Memes',
];

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get('ref') || '';

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [niche, setNiche] = useState('Tech & AI');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
    const cleanUsername = username.toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanUsername.length < 3) {
      setError('Username must be at least 3 characters (letters, numbers, underscore).');
      setLoading(false);
      return;
    }

    const supabase = createClient();

    // Check username availability first
    const { data: existing, error: usernameCheckError } = await supabase
      .from('profiles')
      .select('username')
      .eq('username', cleanUsername)
      .maybeSingle();

    if (usernameCheckError) {
      throw new Error(`Could not check username availability: ${usernameCheckError.message}`);
    }

    if (existing) {
      setError('That KitDrop username is already taken. Try another one.');
      setLoading(false);
      return;
    }

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError || !authData.user) {
      setError(signUpError?.message || 'Signup failed.');
      setLoading(false);
      return;
    }

    const { error: profileError } = await supabase.from('profiles').insert({
      id: authData.user.id,
      email,
      username: cleanUsername,
      full_name: fullName,
      instagram_handle: instagramHandle.replace(/^@/, ''),
      niche,
      referred_by: refCode || null,
    });

    if (profileError) {
      setError(profileError.message);
      setLoading(false);
      return;
    }

    router.push('/create-kit');
    router.refresh();
    } catch (err: unknown) {
      console.error('Signup error:', err);
      setError(err instanceof Error ? err.message : 'An unexpected signup error occurred.');
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSignup} className="space-y-4">
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-zinc-400 mb-1">Full Name</label>
        <input
          type="text"
          required
          placeholder="Aditya Jaiswal"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-400 mb-1">
          KitDrop Link (kitdrop.vercel.app/username)
        </label>
        <input
          type="text"
          required
          placeholder="adityatech"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Instagram Handle</label>
          <input
            type="text"
            required
            placeholder="@yourhandle"
            value={instagramHandle}
            onChange={(e) => setInstagramHandle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Primary Niche</label>
          <select
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
          >
            {NICHES.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-400 mb-1">Email</label>
        <input
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-zinc-400 mb-1">Password</label>
        <input
          type="password"
          required
          minLength={6}
          placeholder="Min 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm transition"
      >
        {loading ? 'Creating account...' : 'Continue to Upload Screenshot →'}
      </button>
    </form>
  );
}

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
        <Link href="/" className="text-lg font-bold">
          Kit<span className="text-emerald-400">Drop</span>
        </Link>
        <h1 className="mt-4 text-2xl font-bold">Claim your media kit link</h1>
        <p className="mt-1 text-sm text-zinc-400 mb-6">
          Free forever. Takes 30 seconds.
        </p>

        <Suspense fallback={<div className="text-sm text-zinc-400">Loading...</div>}>
          <SignupForm />
        </Suspense>

        <p className="mt-5 text-center text-xs text-zinc-400">
          Already have an account?{' '}
          <Link href="/login" className="text-emerald-400 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}

'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const NICHES = ['Tech & AI', 'Finance & Education', 'Business & SaaS', 'Fitness & Health', 'Fashion & Lifestyle', 'Entertainment & Memes'];

function OnboardingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get('ref') || '';
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [niche, setNiche] = useState('Tech & AI');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('Your session expired. Please log in again.');

      const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      const cleanHandle = instagramHandle.trim().replace(/^@/, '');
      if (cleanUsername.length < 3) throw new Error('Username must be at least 3 characters.');
      if (!fullName.trim()) throw new Error('Enter your name.');
      if (!cleanHandle) throw new Error('Enter your Instagram handle.');

      const { data: existing, error: checkError } = await supabase.from('profiles')
        .select('id').eq('username', cleanUsername).maybeSingle();
      if (checkError) throw new Error('Could not check username: ' + checkError.message);
      if (existing && existing.id !== user.id) throw new Error('That KitDrop username is already taken.');

      const { error: saveError } = await supabase.from('profiles').upsert({
        id: user.id,
        email: user.email || '',
        username: cleanUsername,
        full_name: fullName.trim(),
        instagram_handle: cleanHandle,
        niche,
        referred_by: refCode || null,
      }, { onConflict: 'id' });
      if (saveError) throw saveError;

      router.replace('/create-kit');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not save your creator profile.');
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
        <Link href="/" className="text-lg font-bold">Kit<span className="text-emerald-400">Drop</span></Link>
        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-emerald-400">Step 1 of 2 · Creator profile</p>
        <h1 className="mt-2 text-2xl font-bold">Let’s set up your creator profile</h1>
        <p className="mt-1 mb-6 text-sm text-zinc-400">This information appears on your media kit. You can update it later.</p>
        <form onSubmit={saveProfile} className="space-y-4">
          {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>}
          <div><label className="block text-xs text-zinc-400 mb-1">Full name</label>
            <input required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your name"
              className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" /></div>
          <div><label className="block text-xs text-zinc-400 mb-1">KitDrop username</label>
            <input required minLength={3} value={username} onChange={e => setUsername(e.target.value.toLowerCase())} placeholder="yourname"
              className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" />
            <p className="mt-1 text-xs text-zinc-500">kitdrop-three.vercel.app/{username || 'username'}</p></div>
          <div><label className="block text-xs text-zinc-400 mb-1">Instagram handle</label>
            <input required value={instagramHandle} onChange={e => setInstagramHandle(e.target.value)} placeholder="@yourhandle"
              className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" /></div>
          <div><label className="block text-xs text-zinc-400 mb-1">Primary niche</label>
            <select value={niche} onChange={e => setNiche(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500">
              {NICHES.map(item => <option key={item} value={item}>{item}</option>)}
            </select></div>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm">
            {loading ? 'Saving profile...' : 'Continue to upload insights →'}
          </button>
        </form>
      </div>
    </main>
  );
}


export default function OnboardingPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center"><p className="text-sm text-zinc-400">Loading onboarding...</p></main>}>
      <OnboardingForm />
    </Suspense>
  );
}

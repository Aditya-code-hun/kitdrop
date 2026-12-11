'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const NICHES = ['Tech & AI', 'Finance & Education', 'Business & SaaS', 'Fitness & Health', 'Fashion & Lifestyle', 'Entertainment & Memes'];

function makeUsername(value: string) {
  return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_]/g, '').slice(0, 24);
}

function OnboardingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams.get('ref') || '';
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [niche, setNiche] = useState('Tech & AI');
  const [userId, setUserId] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [usernameStatus, setUsernameStatus] = useState('idle');
  const [usernameMessage, setUsernameMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadUser() {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (!active) return;
      if (userError || !user) {
        router.replace('/login');
        return;
      }
      setUserId(user.id);
      const metadata = user.user_metadata || {};
      const name = String(metadata.full_name || metadata.name || metadata.display_name || '').trim();
      const emailName = (user.email || '').split('@')[0] || '';
      const suggestedName = name || emailName;
      setFullName(suggestedName);
      setUsername(makeUsername(suggestedName) || 'creator');
      setProfileLoading(false);
    }
    loadUser();
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    const candidate = makeUsername(username);
    if (candidate.length < 3 || !userId) {
      setUsernameStatus('idle');
      setUsernameMessage(candidate.length > 0 && candidate.length < 3 ? 'Use at least 3 characters.' : '');
      return;
    }

    let active = true;
    setUsernameStatus('checking');
    setUsernameMessage('Checking availability...');
    const timer = setTimeout(async () => {
      const supabase = createClient();
      const { data, error: checkError } = await supabase.rpc('is_username_available', {
        candidate_username: candidate,
      });

      if (!active) return;
      if (checkError) {
        setUsernameStatus('error');
        setUsernameMessage('Username check is temporarily unavailable. Try saving; duplicate usernames are still blocked.');
      } else if (data === false) {
        setUsernameStatus('taken');
        setUsernameMessage('This username is already taken.');
      } else {
        setUsernameStatus('available');
        setUsernameMessage('Username is available.');
      }
    }, 450);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [username, userId]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('Your session expired. Please log in again.');

      const cleanUsername = makeUsername(username);
      const cleanHandle = instagramHandle.trim().replace(/^@/, '').replace(/\s/g, '');
      if (cleanUsername.length < 3) throw new Error('Username must be at least 3 characters.');
      if (!fullName.trim()) throw new Error('Enter your name.');
      if (!cleanHandle) throw new Error('Enter your Instagram handle.');

      const { data: available, error: availabilityError } = await supabase.rpc('is_username_available', {
        candidate_username: cleanUsername,
      });
      if (availabilityError) throw new Error('Username check failed. Please try again in a moment.');
      if (available === false) throw new Error('That KitDrop username is already taken.');

      const { error: saveError } = await supabase.from('profiles').upsert({
        id: user.id,
        email: user.email || '',
        username: cleanUsername,
        full_name: fullName.trim(),
        instagram_handle: cleanHandle,
        niche,
        referred_by: refCode || null,
      }, { onConflict: 'id' });
      if (saveError?.code === '23505') throw new Error('That KitDrop username is already taken. Try another one.');
      if (saveError) throw saveError;

      router.replace('/create-kit');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not save your creator profile.');
      setLoading(false);
    }
  }

  if (profileLoading) {
    return <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center"><p className="text-sm text-zinc-400">Loading your account...</p></main>;
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-md bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
        <Link href="/" className="text-lg font-bold">Kit<span className="text-emerald-400">Drop</span></Link>
        <div className="mt-5 flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-emerald-400">Creator setup</span>
          <span className="text-zinc-500">Step 1 of 2</span>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-zinc-800 overflow-hidden"><div className="h-full w-1/2 rounded-full bg-emerald-400" /></div>
        <h1 className="mt-5 text-2xl font-bold">Let’s set up your creator profile</h1>
        <p className="mt-1 mb-6 text-sm text-zinc-400">Your details will appear on your media kit. You can edit them later.</p>
        <form onSubmit={saveProfile} className="space-y-4">
          {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">{error}</div>}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Full name</label>
            <input required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your name" autoComplete="name"
              className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">KitDrop username</label>
            <input required minLength={3} maxLength={24} value={username} onChange={e => setUsername(makeUsername(e.target.value))} placeholder="yourname" autoComplete="username"
              className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" />
            <p className="mt-1 text-xs text-zinc-500">kitdrop-three.vercel.app/{makeUsername(username) || 'username'}</p>
            {usernameMessage && <p className={'mt-1 text-xs ' + (usernameStatus === 'available' ? 'text-emerald-400' : usernameStatus === 'taken' || usernameStatus === 'error' ? 'text-red-400' : 'text-zinc-500')}>{usernameMessage}</p>}
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Instagram handle</label>
            <input required value={instagramHandle} onChange={e => setInstagramHandle(e.target.value)} placeholder="@yourhandle"
              className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500" />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Primary niche</label>
            <select value={niche} onChange={e => setNiche(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500">
              {NICHES.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading || usernameStatus === 'taken' || usernameStatus === 'checking'} className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm">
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

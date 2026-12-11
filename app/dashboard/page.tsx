import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { ExternalLink, Sparkles, MessageCircle, Gift } from 'lucide-react';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) redirect('/onboarding');

  const { data: kit } = await supabase
    .from('media_kits')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  const isPro = profile.plan_type !== 'free';

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 px-5 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Creator Dashboard</h1>
            <p className="text-xs text-zinc-400">
              @{profile.instagram_handle} • Plan:{' '}
              <span className="uppercase text-emerald-400 font-semibold">
                {profile.plan_type}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/create-kit"
              className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold"
            >
              {kit ? 'Update Stats' : 'Create Kit'}
            </Link>
            {kit && (
              <Link
                href={`/${profile.username}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 text-zinc-950 text-xs font-bold"
              >
                Live Kit <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Affiliate Referral Box */}
        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold mb-1">
            <Gift className="w-4 h-4" /> Earn 35% Recurring Affiliate Commission
          </div>
          <p className="text-xs text-zinc-400 mb-3">
            Share your creator referral link. Whenever another creator upgrades to Pro or buys a Deal Pass, you earn 35%.
          </p>
          <code className="block p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-emerald-300 select-all">
            https://kitdrop-three.vercel.app/signup?ref={profile.username}
          </code>
        </div>

        {/* AI Brand Pitch Email */}
        {kit?.pitch_email_template && (
          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" /> AI Brand Pitch Email
              </span>
              {!isPro && (
                <Link href="/pricing" className="text-xs text-emerald-400 hover:underline">
                  Upgrade to unlock unlimited pitches →
                </Link>
              )}
            </div>
            <pre className="whitespace-pre-wrap text-xs text-zinc-300 bg-zinc-950 p-4 rounded-xl border border-zinc-800 font-sans leading-relaxed">
              {kit.pitch_email_template}
            </pre>
          </div>
        )}

        {/* Direct WhatsApp Support & Beta Feedback */}
        <div className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Need help or want a feature?</p>
            <p className="text-xs text-zinc-400">Message the founder directly on WhatsApp.</p>
          </div>
          <a
            href="https://wa.me/?text=Hi%20Aditya%2C%20I%27m%20using%20KitDrop%20and%20have%20feedback%3A"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp Us
          </a>
        </div>
      </div>
    </main>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Sparkles, CheckCircle2, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface GeneratedKit {
  followers: number;
  accountsReached: number;
  engagementRate: number;
  topCities: { city: string; percentage: number }[];
  ageSplit: Record<string, number>;
  genderSplit: { male: number; female: number };
  positioningHeadline: string;
  bio: string;
  brandFitCategories: string[];
  pitchEmailTemplate: string;
  rates: {
    reel: number;
    story: number;
    post: number;
    tierLabel: string;
  };
}

async function compressImageToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 1080;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        resolve({ base64, mimeType: 'image/jpeg' });
      };
      img.onerror = reject;
      img.src = event.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function CreateKitPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<{
    id: string;
    username: string;
    full_name: string;
    instagram_handle: string;
    niche: string;
  } | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [kitData, setKitData] = useState<GeneratedKit | null>(null);
  const [templateId, setTemplateId] = useState<'minimal' | 'editorial' | 'dark'>('minimal');

  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      if (!data) {
        router.replace('/onboarding');
        return;
      }
      setProfile(data);
    }
    loadUser();
  }, [router]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    setAnalyzing(true);
    setError('');

    try {
      const { base64, mimeType } = await compressImageToBase64(file);

      const res = await fetch('/api/parse-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          creatorName: profile.full_name,
          instagramHandle: profile.instagram_handle,
          niche: profile.niche,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze screenshot');

      setKitData(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setAnalyzing(false);
    }
  }

  async function handlePublishKit() {
    if (!profile || !kitData) return;
    setSaving(true);
    setError('');

    const supabase = createClient();
    const { error: upsertError } = await supabase.from('media_kits').upsert(
      {
        user_id: profile.id,
        template_id: templateId,
        followers: Number(kitData.followers),
        accounts_reached: Number(kitData.accountsReached),
        engagement_rate: Number(kitData.engagementRate),
        top_cities: kitData.topCities,
        age_split: kitData.ageSplit,
        gender_split: kitData.genderSplit,
        bio: kitData.bio,
        positioning_headline: kitData.positioningHeadline,
        brand_fit_categories: kitData.brandFitCategories,
        pitch_email_template: kitData.pitchEmailTemplate,
        rate_reel: Number(kitData.rates.reel),
        rate_story: Number(kitData.rates.story),
        rate_post: Number(kitData.rates.post),
        insights_uploaded: true,
        is_published: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );

    if (upsertError) {
      setError(upsertError.message);
      setSaving(false);
      return;
    }

    router.push(`/${profile.username}`);
  }
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 px-5 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <span className="text-lg font-bold">
            Kit<span className="text-emerald-400">Drop</span>
          </span>
          {profile && (
            <span className="text-xs text-zinc-400">@{profile.instagram_handle}</span>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold">
          Upload your Instagram Insights screenshot
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Open Instagram → Professional Dashboard → Account Reached / Audience → take a screenshot and upload it here.
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        <label className="mt-6 flex flex-col items-center justify-center border-2 border-dashed border-zinc-700 hover:border-emerald-500 rounded-2xl p-8 bg-zinc-900/40 cursor-pointer transition">
          {analyzing ? (
            <>
              <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mb-2" />
              <p className="text-sm font-medium text-emerald-300">
                Gemini AI is extracting your stats & writing your pitch...
              </p>
            </>
          ) : (
            <>
              <Upload className="w-8 h-8 text-emerald-400 mb-2" />
              <p className="text-sm font-semibold text-white">
                Tap to select Insights screenshot
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                PNG or JPG • Processed in memory, never stored publicly
              </p>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={analyzing}
            className="hidden"
          />
        </label>

        {kitData && (
          <div className="mt-8 space-y-6 bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" /> AI Kit Generated — Review & Tweak Before Publishing
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Followers</label>
                <input
                  type="number"
                  value={kitData.followers > 0 ? kitData.followers : ''}
                  onChange={(e) => setKitData({ ...kitData, followers: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">30d Reach</label>
                <input
                  type="number"
                  value={kitData.accountsReached > 0 ? kitData.accountsReached : ''}
                  onChange={(e) => setKitData({ ...kitData, accountsReached: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Engagement %</label>
                <input
                  type="number"
                  step="0.1"
                  value={kitData.engagementRate > 0 ? kitData.engagementRate : ''}
                  onChange={(e) => setKitData({ ...kitData, engagementRate: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Brand Positioning Headline</label>
              <input
                type="text"
                value={kitData.positioningHeadline}
                onChange={(e) => setKitData({ ...kitData, positioningHeadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Creator Bio</label>
              <textarea
                rows={3}
                value={kitData.bio}
                onChange={(e) => setKitData({ ...kitData, bio: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-2">
                Suggested Sponsorship Rates (₹ INR — Editable)
              </label>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <span className="block text-[11px] text-zinc-500 mb-1">1x Reel (₹)</span>
                  <input
                    type="number"
                    value={kitData.rates.reel}
                    onChange={(e) =>
                      setKitData({
                        ...kitData,
                        rates: { ...kitData.rates, reel: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm font-semibold text-emerald-400"
                  />
                </div>
                <div>
                  <span className="block text-[11px] text-zinc-500 mb-1">1x Static Post (₹)</span>
                  <input
                    type="number"
                    value={kitData.rates.post}
                    onChange={(e) =>
                      setKitData({
                        ...kitData,
                        rates: { ...kitData.rates, post: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm font-semibold text-emerald-400"
                  />
                </div>
                <div>
                  <span className="block text-[11px] text-zinc-500 mb-1">1x Story (₹)</span>
                  <input
                    type="number"
                    value={kitData.rates.story}
                    onChange={(e) =>
                      setKitData({
                        ...kitData,
                        rates: { ...kitData.rates, story: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm font-semibold text-emerald-400"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-2">Choose Kit Theme</label>
              <div className="grid grid-cols-3 gap-2">
                {(['minimal', 'editorial', 'dark'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTemplateId(t)}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium capitalize transition ${
                      templateId === t
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handlePublishKit}
              disabled={saving}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              <Sparkles className="w-4 h-4" />
              {saving ? 'Publishing Live Kit...' : `Publish Kit → /${profile?.username}`}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import KitActions from '@/components/media-kit/KitActions';
import { Sparkles, MapPin, Users, TrendingUp } from 'lucide-react';

export default async function PublicKitPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username.toLowerCase())
    .single();

  if (!profile) notFound();

  const { data: kit } = await supabase
    .from('media_kits')
    .select('*')
    .eq('user_id', profile.id)
    .eq('is_published', true)
    .maybeSingle();

  if (!kit) notFound();

  const isFree = profile.plan_type === 'free';
  const theme = kit.template_id || 'minimal';

  const themeClasses = {
    minimal: 'bg-white text-zinc-900 border-zinc-200',
    editorial: 'bg-amber-50/70 text-stone-900 border-stone-300 font-serif',
    dark: 'bg-zinc-900 text-zinc-100 border-zinc-800',
  }[theme as 'minimal' | 'editorial' | 'dark'] || 'bg-white text-zinc-900 border-zinc-200';

  const cardClasses =
    theme === 'dark'
      ? 'bg-zinc-950/70 border-zinc-800'
      : 'bg-zinc-50/90 border-zinc-200/80';

  // Audience demographics are shown only for kits created after the explicit Insights upload flow.
  // Older records have no reliable provenance, so their stored demographic values are not trusted.
  const insightsUploaded = kit.insights_uploaded === true;
  const topCities: { city: string; percentage: number }[] = insightsUploaded && Array.isArray(kit.top_cities)
    ? kit.top_cities
    : [];
  const displayMetric = (value: number | string | null | undefined) => {
    const numeric = Number(value);
    return Number.isFinite(numeric) && numeric > 0 ? numeric.toLocaleString('en-IN') : 'Not provided';
  };
  const brandFits: string[] = Array.isArray(kit.brand_fit_categories)
    ? kit.brand_fit_categories
    : [];

  return (
    <main className="min-h-screen bg-zinc-950 py-8 px-4 print:bg-white print:p-0">
      <div className="max-w-3xl mx-auto">
        <KitActions
          username={profile.username}
          creatorName={profile.full_name || profile.username}
          niche={profile.niche}
          followers={insightsUploaded && Number(kit.followers) > 0 ? Number(kit.followers) : null}
          engagementRate={insightsUploaded && Number(kit.engagement_rate) > 0 ? Number(kit.engagement_rate) : null}
        />

        {/* Printable Media Kit Sheet */}
        <article
          className={`rounded-3xl border p-6 sm:p-10 shadow-2xl print:shadow-none print:border-none ${themeClasses}`}
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-current/10 pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600 mb-2">
                Creator Media Kit • {profile.niche}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {profile.full_name}
              </h1>
              <p className="text-sm opacity-70 mt-0.5">@{profile.instagram_handle}</p>
            </div>
          </div>

          {/* Positioning & Bio */}
          <div className="mt-6">
            <h2 className="text-lg sm:text-xl font-bold leading-snug">
              {kit.positioning_headline}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base opacity-80 leading-relaxed">
              {kit.bio}
            </p>
          </div>

          {/* Key Metrics Grid */}
          <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
            <div className={`p-4 rounded-2xl border ${cardClasses}`}>
              <div className="flex items-center gap-1.5 text-xs opacity-65 mb-1">
                <Users className="w-3.5 h-3.5 text-emerald-500" /> Followers
              </div>
              <p className="text-xl sm:text-2xl font-extrabold">
                {insightsUploaded ? displayMetric(kit.followers) : 'Not provided'}
              </p>
            </div>
            <div className={`p-4 rounded-2xl border ${cardClasses}`}>
              <div className="flex items-center gap-1.5 text-xs opacity-65 mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> 30-Day Reach
              </div>
              <p className="text-xl sm:text-2xl font-extrabold">
                {insightsUploaded ? displayMetric(kit.accounts_reached) : 'Not provided'}
              </p>
            </div>
            <div className={`p-4 rounded-2xl border ${cardClasses}`}>
              <div className="flex items-center gap-1.5 text-xs opacity-65 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-emerald-500" /> Engagement
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">
                {insightsUploaded && Number(kit.engagement_rate) > 0 ? `${kit.engagement_rate}%` : 'Not provided'}
              </p>
            </div>
          </div>

          {/* Audience Demographics & Brand Fit */}
          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            <div className={`p-5 rounded-2xl border ${cardClasses}`}>
              <h3 className="text-xs font-bold uppercase tracking-wider opacity-65 mb-3 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-500" /> Top Audience Cities
              </h3>
              {topCities.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {topCities.slice(0, 4).map((item, i) => (
                    <li key={i} className="flex justify-between font-medium">
                      <span>{item.city}</span>
                      <span className="opacity-70">{item.percentage}%</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs opacity-65">City breakdown not provided.</p>
              )}
              {insightsUploaded && kit.gender_split && (Number(kit.gender_split.male) > 0 || Number(kit.gender_split.female) > 0) && (
                <p className="mt-3 pt-3 border-t border-current/10 text-xs opacity-75">
                  Gender Split: {Number(kit.gender_split.male) || 0}% Male / {Number(kit.gender_split.female) || 0}% Female
                </p>
              )}
            </div>

            <div className={`p-5 rounded-2xl border ${cardClasses}`}>
              <h3 className="text-xs font-bold uppercase tracking-wider opacity-65 mb-3">
                Ideal Brand Fit Categories
              </h3>
              <div className="flex flex-wrap gap-2">
                {brandFits.map((cat, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Standard Rate Card */}
          <div className="mt-8">
            <h3 className="text-xs font-bold uppercase tracking-wider opacity-65 mb-3">
              Standard Collaboration Rates (INR)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className={`p-4 rounded-2xl border text-center ${cardClasses}`}>
                <p className="text-xs opacity-70">1x Dedicated Reel</p>
                <p className="mt-1 text-lg sm:text-xl font-extrabold text-emerald-600">
                  ₹{Number(kit.rate_reel).toLocaleString('en-IN')}
                </p>
              </div>
              <div className={`p-4 rounded-2xl border text-center ${cardClasses}`}>
                <p className="text-xs opacity-70">1x Static / Carousel</p>
                <p className="mt-1 text-lg sm:text-xl font-extrabold text-emerald-600">
                  ₹{Number(kit.rate_post).toLocaleString('en-IN')}
                </p>
              </div>
              <div className={`p-4 rounded-2xl border text-center ${cardClasses}`}>
                <p className="text-xs opacity-70">1x Story + Link</p>
                <p className="mt-1 text-lg sm:text-xl font-extrabold text-emerald-600">
                  ₹{Number(kit.rate_story).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>

          {/* Viral Affiliate Footer Badge (Free Tier Only) */}
          {isFree && (
            <div className="mt-10 pt-5 border-t border-current/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs opacity-75">
              <span>Want a brand-ready media kit in 30 seconds?</span>
              <Link
                href={`/signup?ref=${profile.username}`}
                className="font-bold text-emerald-600 hover:underline"
              >
                Made with KitDrop • Create Yours Free →
              </Link>
            </div>
          )}
        </article>
      </div>
    </main>
  );
}

import Link from 'next/link';
import { Sparkles, Zap, Share2, IndianRupee } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <nav className="max-w-5xl mx-auto px-5 py-5 flex items-center justify-between border-b border-zinc-800/80">
        <span className="text-xl font-bold tracking-tight">
          Kit<span className="text-emerald-400">Drop</span>
        </span>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/login" className="text-zinc-400 hover:text-white">
            Log in
          </Link>
          <Link
            href="/signup"
            className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold px-4 py-2 rounded-lg transition"
          >
            Create Free Kit
          </Link>
        </div>
      </nav>

      <section className="max-w-3xl mx-auto px-5 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium mb-6">
          <Sparkles className="w-3.5 h-3.5" /> Built for Indian & Global Creators
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight">
          Get a brand-ready media kit in{' '}
          <span className="text-emerald-400">30 seconds.</span>
        </h1>
        <p className="mt-5 text-zinc-400 text-base sm:text-lg max-w-xl mx-auto">
          Upload one Instagram Insights screenshot. AI extracts your audience stats,
          writes your sponsor positioning, calculates your Reel & Story rates, and
          publishes a shareable link + PDF.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/signup"
            className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-7 py-3.5 rounded-xl text-base transition"
          >
            Build My Media Kit Free →
          </Link>
          <Link
            href="/pricing"
            className="w-full sm:w-auto bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-medium px-6 py-3.5 rounded-xl text-base transition"
          >
            See Pro & ₹499 Deal Pass
          </Link>
        </div>

        <div className="mt-16 grid sm:grid-cols-3 gap-4 text-left">
          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <Zap className="w-5 h-5 text-emerald-400 mb-3" />
            <h3 className="font-semibold text-white">Screenshot to Kit</h3>
            <p className="mt-1 text-sm text-zinc-400">
              No risky password sharing. Drop an Insights screenshot and AI pulls reach, demographics & engagement.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <IndianRupee className="w-5 h-5 text-emerald-400 mb-3" />
            <h3 className="font-semibold text-white">Smart Rate Card</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Stop undercharging. Get benchmarked Reel, Post, and Story rates tailored to your niche CPM.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <Share2 className="w-5 h-5 text-emerald-400 mb-3" />
            <h3 className="font-semibold text-white">1-Click WhatsApp & PDF</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Send your live kit link directly to brand managers on WhatsApp or download a clean PDF.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

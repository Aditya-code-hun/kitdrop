import Link from 'next/link';
import { Check } from 'lucide-react';

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 px-5 py-12">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="text-lg font-bold">
          Kit<span className="text-emerald-400">Drop</span>
        </Link>
        <h1 className="mt-6 text-3xl sm:text-4xl font-extrabold">
          Simple pricing. Zero subscription traps.
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Start free forever, grab a one-time pass for your next campaign, or go Pro.
        </p>

        <div className="mt-10 grid md:grid-cols-3 gap-5">
          {/* Free */}
          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold">Starter</h2>
              <p className="mt-2 text-3xl font-extrabold">₹0</p>
              <p className="text-xs text-zinc-400">Free forever</p>
              <ul className="mt-6 space-y-2.5 text-xs text-zinc-300">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> AI Screenshot-to-Kit</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Public KitDrop Link & PDF</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 1-Click WhatsApp Share</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 35% Affiliate Referral Link</li>
              </ul>
            </div>
            <Link
              href="/signup"
              className="mt-8 block text-center py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold"
            >
              Start Free
            </Link>
          </div>

          {/* One-Time Brand Deal Pass */}
          <div className="p-6 rounded-2xl bg-zinc-900 border-2 border-emerald-500 flex flex-col justify-between">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold mb-2">
                MOST POPULAR IN INDIA
              </span>
              <h2 className="text-lg font-bold">Brand Deal Pass</h2>
              <p className="mt-2 text-3xl font-extrabold">₹499</p>
              <p className="text-xs text-zinc-400">One-time payment • No recurring bills</p>
              <ul className="mt-6 space-y-2.5 text-xs text-zinc-200">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Remove &quot;Made with KitDrop&quot; badge</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Unlock all 3 premium themes</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 15 AI Brand Pitch Emails</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Lifetime access to current kit</li>
              </ul>
            </div>
            <a
              href="https://wa.me/?text=Hi%20Aditya%2C%20I%20want%20to%20unlock%20the%20%E2%82%B9499%20KitDrop%20Brand%20Deal%20Pass%20via%20UPI!"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 block text-center py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold"
            >
              Unlock via UPI →
            </a>
          </div>

          {/* Pro Monthly */}
          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold">Creator Pro</h2>
              <p className="mt-2 text-3xl font-extrabold">
                ₹299<span className="text-sm font-normal text-zinc-400">/mo</span>
              </p>
              <p className="text-xs text-zinc-400">or $9/mo Global</p>
              <ul className="mt-6 space-y-2.5 text-xs text-zinc-300">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Everything in Brand Deal Pass</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Unlimited AI Brand Pitch Emails</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Priority Rate Card Calibration</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Early Instagram API Auto-Sync</li>
              </ul>
            </div>
            <a
              href="https://wa.me/?text=Hi%20Aditya%2C%20I%20want%20to%20activate%20KitDrop%20Pro%20(%E2%82%B9299%2Fmo)!"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 block text-center py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold"
            >
              Get Pro Access →
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}

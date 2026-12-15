'use client';

import { useState } from 'react';
import { Share2, Download, Copy, Check } from 'lucide-react';

interface KitActionsProps {
  username: string;
  creatorName: string;
  niche: string;
  followers: number | null;
  engagementRate: number | null;
}

export default function KitActions({
  username,
  creatorName,
  niche,
  followers,
  engagementRate,
}: KitActionsProps) {
  const [copied, setCopied] = useState(false);

  const kitUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/${username}`
      : `https://kitdrop-three.vercel.app/${username}`;

  const metricSummary = [
    followers !== null && Number.isFinite(followers) && followers > 0
      ? `${followers.toLocaleString('en-IN')} followers`
      : null,
    engagementRate !== null && Number.isFinite(engagementRate) && engagementRate > 0
      ? `${engagementRate}% engagement`
      : null,
  ].filter(Boolean).join(', ');

  const whatsappText = encodeURIComponent(
    `Hi! Sharing ${creatorName}'s (${niche}) Instagram media kit${metricSummary ? ` — ${metricSummary}` : ''}, with collaboration details:\n${kitUrl}`
  );

  function handleCopy() {
    navigator.clipboard.writeText(kitUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="print:hidden flex flex-wrap items-center gap-2.5 mb-6">
      <a
        href={`https://wa.me/?text=${whatsappText}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition"
      >
        <Share2 className="w-3.5 h-3.5" /> Share on WhatsApp
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium text-xs transition"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? 'Link Copied' : 'Copy Link'}
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium text-xs transition"
      >
        <Download className="w-3.5 h-3.5" /> Save PDF
      </button>
    </div>
  );
}

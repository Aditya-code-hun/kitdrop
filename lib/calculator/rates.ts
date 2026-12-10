export interface RateInput {
  followers: number;
  accountsReached: number;
  engagementRate: number;
  niche: string;
}

export interface CalculatedRates {
  reel: number;
  story: number;
  post: number;
  tierLabel: string;
}

const NICHE_MULTIPLIERS: Record<string, number> = {
  'Tech & AI': 1.45,
  'Finance & Education': 1.5,
  'Business & SaaS': 1.55,
  'Fitness & Health': 1.15,
  'Fashion & Lifestyle': 1.1,
  'Entertainment & Memes': 0.85,
};

function roundToNearest500(amount: number): number {
  if (amount < 1000) return Math.max(500, Math.round(amount / 100) * 100);
  return Math.round(amount / 500) * 500;
}

export function calculateCreatorRates(input: RateInput): CalculatedRates {
  const { followers, accountsReached, engagementRate, niche } = input;
  const effectiveReach = accountsReached > 0 ? accountsReached : Math.round(followers * 0.35);

  const reachComponent = (effectiveReach / 1000) * 180;
  const followerComponent = (followers / 1000) * 120;
  const baseReel = reachComponent * 0.6 + followerComponent * 0.4;

  const engMultiplier =
    engagementRate >= 8 ? 1.4 :
    engagementRate >= 5 ? 1.25 :
    engagementRate >= 3 ? 1.1 :
    engagementRate >= 1.5 ? 1.0 : 0.85;

  const nicheMultiplier = NICHE_MULTIPLIERS[niche] ?? 1.0;

  const reel = roundToNearest500(Math.max(1500, baseReel * engMultiplier * nicheMultiplier));
  const post = roundToNearest500(Math.max(1000, reel * 0.7));
  const story = roundToNearest500(Math.max(500, reel * 0.35));

  const tierLabel =
    followers >= 100000 ? 'Macro Creator' :
    followers >= 25000 ? 'Mid-Tier Creator' :
    followers >= 5000 ? 'Micro Creator' : 'Nano Creator';

  return { reel, story, post, tierLabel };
}

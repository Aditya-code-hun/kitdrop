import { NextRequest, NextResponse } from 'next/server';
import { generateKitFromScreenshot } from '@/lib/ai/gemini';
import { calculateCreatorRates } from '@/lib/calculator/rates';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, mimeType, creatorName, instagramHandle, niche } = body;

    if (!imageBase64 || !mimeType) {
      return NextResponse.json(
        { error: 'Insights screenshot is required.' },
        { status: 400 }
      );
    }

    const aiData = await generateKitFromScreenshot({
      imageBase64,
      mimeType,
      creatorName: creatorName || 'Creator',
      instagramHandle: instagramHandle || 'creator',
      niche: niche || 'Tech & AI',
    });

    const rates = calculateCreatorRates({
      followers: aiData.followers,
      accountsReached: aiData.accountsReached,
      engagementRate: aiData.engagementRate,
      niche: niche || 'Tech & AI',
    });

    return NextResponse.json({
      ...aiData,
      rates,
    });
  } catch (error: unknown) {
    console.error('Parse insights error:', error);
    const message = error instanceof Error ? error.message : 'Failed to parse screenshot';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

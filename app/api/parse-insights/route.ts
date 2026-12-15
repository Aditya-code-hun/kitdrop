import { NextRequest, NextResponse } from 'next/server';
import { generateKitFromScreenshot } from '@/lib/ai/gemini';
import { calculateCreatorRates } from '@/lib/calculator/rates';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

const MAX_REQUEST_BYTES = 8 * 1024 * 1024;
const MAX_IMAGE_BASE64_LENGTH = 7 * 1024 * 1024;

export async function POST(req: NextRequest) {
  // This endpoint calls a paid AI API. Never allow anonymous visitors to spend
  // the application's Gemini quota.
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Please sign in to analyze an Insights screenshot.' }, { status: 401 });
  }

  const contentLength = Number(req.headers.get('content-length') || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: 'Image is too large. Please upload an image under 5 MB.' }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { imageBase64, mimeType, creatorName, instagramHandle, niche } = body;

  if (typeof imageBase64 !== 'string' || typeof mimeType !== 'string' || !imageBase64) {
    return NextResponse.json({ error: 'Insights screenshot is required.' }, { status: 400 });
  }

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
    return NextResponse.json({ error: 'Please upload a JPG, PNG, or WebP image.' }, { status: 415 });
  }

  if (
    imageBase64.length > MAX_IMAGE_BASE64_LENGTH ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64) ||
    imageBase64.length % 4 !== 0
  ) {
    return NextResponse.json({ error: 'Invalid or oversized image. Please choose an image under 5 MB.' }, { status: 400 });
  }

  const safeCreatorName = typeof creatorName === 'string' ? creatorName.slice(0, 80) : 'Creator';
  const safeInstagramHandle = typeof instagramHandle === 'string'
    ? instagramHandle.replace(/^@/, '').slice(0, 40)
    : 'creator';
  const safeNiche = typeof niche === 'string' ? niche.slice(0, 80) : 'General';

  try {
    const aiData = await generateKitFromScreenshot({
      imageBase64,
      mimeType,
      creatorName: safeCreatorName,
      instagramHandle: safeInstagramHandle,
      niche: safeNiche,
    });

    const rates = calculateCreatorRates({
      followers: aiData.followers,
      accountsReached: aiData.accountsReached,
      engagementRate: aiData.engagementRate,
      niche: safeNiche,
    });

    return NextResponse.json({
      ...aiData,
      rates,
    });
  } catch (error: unknown) {
    console.error('Parse insights error:', error);
    return NextResponse.json(
      { error: 'We could not analyze this image. Please check that it is a clear Instagram Insights screenshot and try again.' },
      { status: 502 }
    );
  }
}

import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export interface ParsedKitData {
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
}

export async function generateKitFromScreenshot(params: {
  imageBase64: string;
  mimeType: string;
  creatorName: string;
  instagramHandle: string;
  niche: string;
}): Promise<ParsedKitData> {
  const model = genAI.getGenerativeModel({
    model: 'gemini-3.5-flash-lite',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const prompt = `
You are an expert creator-economy strategist and media-kit copywriter for Indian and global brand partnerships.
Analyze the attached Instagram Insights screenshot for creator "${params.creatorName}" (@${params.instagramHandle}) in the "${params.niche}" niche.

DATA INTEGRITY RULES — FOLLOW THESE STRICTLY:
1. Extract only metrics that are clearly visible and readable in the screenshot.
2. Never estimate, infer, round up, or invent followers, reach, engagement, audience demographics, or city percentages. These are claims a creator may show to a paying brand.
3. If a metric is missing, cropped, ambiguous, or unreadable, use 0 for that numeric field. Use an empty array for topCities when no city data is visible. Use 0 for each age/gender bucket that is not explicitly visible.
4. Do not treat a number from one metric as evidence for another metric. For example, follower count does not reveal reach or engagement rate.
5. Keep percentages within 0–100. Do not invent demographic splits just to make totals equal 100.
6. You may write useful positioning and sponsor copy from the creator's name, handle, and stated niche, but do not claim audience trust, campaign results, purchase intent, or performance outcomes unless the screenshot explicitly proves them.
7. Do not imply that suggested sponsorship rates are verified market benchmarks; rates are calculated separately by the application.

Return ONLY a valid JSON object with this exact schema:
{
  "followers": number,
  "accountsReached": number,
  "engagementRate": number,
  "topCities": [{ "city": string, "percentage": number }],
  "ageSplit": { "18-24": number, "25-34": number, "35-44": number },
  "genderSplit": { "male": number, "female": number },
  "positioningHeadline": "One punchy 8-12 word value proposition for brands, without unsupported performance claims",
  "bio": "A concise 2-3 sentence brand-ready creator bio based only on the provided creator name and niche; do not invent credentials or results",
  "brandFitCategories": ["Category 1", "Category 2", "Category 3", "Category 4"],
  "pitchEmailTemplate": "A crisp sponsorship pitch email with placeholders like [Brand Name]. Do not include invented audience metrics or campaign results."
}
`;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: params.imageBase64,
        mimeType: params.mimeType,
      },
    },
  ]);

  const text = result.response.text();
  return JSON.parse(text) as ParsedKitData;
}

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
You are an expert creator economy strategist and media kit copywriter for Indian and global brand partnerships.
Analyze the attached Instagram Insights screenshot for creator "${params.creatorName}" (@${params.instagramHandle}) in the "${params.niche}" niche.

1. Extract any visible metrics from the screenshot (followers, accounts reached, engagement rate, top cities, age ranges, gender percentages). If a specific metric is not visible in this screenshot, estimate realistic conservative defaults proportional to the visible numbers (or 0 if completely unknown).
2. Write sharp, high-converting media kit copy tailored to sponsors in the "${params.niche}" niche.

Return ONLY a valid JSON object with this exact schema:
{
  "followers": number,
  "accountsReached": number,
  "engagementRate": number,
  "topCities": [{ "city": string, "percentage": number }],
  "ageSplit": { "18-24": number, "25-34": number, "35-44": number },
  "genderSplit": { "male": number, "female": number },
  "positioningHeadline": "One punchy 8-12 word value proposition for brands",
  "bio": "2-3 sentence brand-ready creator bio highlighting audience trust and content impact",
  "brandFitCategories": ["Category 1", "Category 2", "Category 3", "Category 4"],
  "pitchEmailTemplate": "A crisp, ready-to-send 120-word brand sponsorship pitch email with placeholders like [Brand Name]"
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

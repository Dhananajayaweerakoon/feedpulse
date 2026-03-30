import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);

interface GeminiAnalysis {
  category: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  priority_score: number;
  summary: string;
  tags: string[];
}

export async function analyzeWithGemini(
  title: string,
  description: string
): Promise<GeminiAnalysis | null> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Analyse this product feedback. Return ONLY valid JSON with these exact fields, no extra text, no markdown:
{
  "category": "Bug | Feature Request | Improvement | Other",
  "sentiment": "Positive | Neutral | Negative",
  "priority_score": <number 1-10>,
  "summary": "<one sentence summary>",
  "tags": ["tag1", "tag2", "tag3"]
}

Title: ${title}
Description: ${description}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean) as GeminiAnalysis;
    return parsed;
  } catch (error) {
    console.error('Gemini analysis failed:', error);
    return null; 
  }
}

export async function generateWeeklySummary(feedbackItems: Array<{ title: string; description: string }>): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const feedbackText = feedbackItems
      .map((f, i) => `${i + 1}. ${f.title}: ${f.description}`)
      .join('\n');

    const prompt = `Based on the following product feedback from the last 7 days, identify the top 3 themes. Be concise and actionable.

Feedback:
${feedbackText}

Return a short paragraph (3-5 sentences) describing the top 3 themes.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch {
    return 'Unable to generate summary at this time.';
  }
}
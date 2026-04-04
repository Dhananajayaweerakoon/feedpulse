import { GoogleGenerativeAI } from '@google/generative-ai';
import * as fs from 'fs';

interface GeminiAnalysis {
  category: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  priority_score: number;
  summary: string;
  tags: string[];
}

// Helper to ensure we only init if the key exists when the function is called
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from environment variables!");
  }
  return new GoogleGenerativeAI(apiKey);
}

export async function analyzeWithGemini(
  title: string,
  description: string
): Promise<GeminiAnalysis | null> {
  try {
    const genAI = getGenAI();
   const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `Analyse this product feedback. Return ONLY valid JSON with these exact fields:
{
  "category": "Bug | Feature Request | Improvement | Other",
  "sentiment": "Positive | Neutral | Negative",
  "priority_score": <number 1-10>,
  "summary": "<one sentence summary>",
  "tags": ["tag1", "tag2", "tag3"]
}

Title: ${title}
Description: ${description}`;

    const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
            // This guarantees the model returns clean JSON without markdown!
            responseMimeType: "application/json",
        }
    });
    
    const text = result.response.text();
    const parsed = JSON.parse(text) as GeminiAnalysis;
    return parsed;
    
  } catch (error) {
    fs.appendFileSync('gemini_debug.txt', 'Analyze Error: ' + (error instanceof Error ? error.stack : String(error)) + '\n');
    console.error('\n❌ Gemini Analysis Failed:', error);
    return null; 
  }
}

export async function generateWeeklySummary(feedbackItems: Array<{ title: string; description: string }>): Promise<string> {
  try {
    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
    
    if (feedbackItems.length === 0) {
        return "Not enough feedback this week to generate a summary.";
    }

    const feedbackText = feedbackItems
      .map((f, i) => `${i + 1}. ${f.title}: ${f.description}`)
      .join('\n');

    const prompt = `Based on the following product feedback from the last 7 days, identify the top 3 themes. Be concise and actionable.

Feedback:
${feedbackText}

Return a short paragraph (3-5 sentences) describing the top 3 themes.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
    
  } catch (error) {
    fs.appendFileSync('gemini_debug.txt', 'Summary Error: ' + (error instanceof Error ? error.stack : String(error)) + '\n');
    // Logging this is crucial so you know exactly why the summary failed!
    console.error('\n❌ Gemini Summary Failed:', error);
    return 'Error: ' + (error instanceof Error ? error.message : String(error));
  }
}
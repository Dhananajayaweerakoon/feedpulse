const fs = require('fs');
require('dotenv').config({ path: 'c:/Users/ASUS/Documents/GitHub/feedpulse/backend/.env' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function test() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
    const prompt = 'Analyse this product feedback. Return ONLY valid JSON with these exact fields:\n{\n  "category": "Bug | Feature Request | Improvement | Other",\n  "sentiment": "Positive | Neutral | Negative",\n  "priority_score": 5,\n  "summary": "summary",\n  "tags": ["tag1", "tag2", "tag3"]\n}\n\nTitle: test bug\nDescription: test description';
    
    const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
            responseMimeType: "application/json",
        }
    });
    fs.writeFileSync('test_gemini_latest_out.json', JSON.stringify({ 
      success: true, 
      text: result.response.text(),
      parsed_try: JSON.parse(result.response.text())
    }, null, 2));
  } catch (error) {
    fs.writeFileSync('test_gemini_latest_out.json', JSON.stringify({ 
      success: false, 
      error: error.message 
    }, null, 2));
  }
}
test();

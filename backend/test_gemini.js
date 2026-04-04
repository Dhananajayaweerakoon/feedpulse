require('dotenv').config({ path: 'c:/Users/ASUS/Documents/GitHub/feedpulse/backend/.env' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function test() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const prompt = 'Test';
    const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
            responseMimeType: "application/json",
        }
    });
    console.log(result.response.text());
  } catch (error) {
    console.error('FAILED gemini-pro:', error.message);
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = '{"test": "test"}';
    const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
            responseMimeType: "application/json",
        }
    });
    console.log("SUCCESS gemini-1.5-flash:", result.response.text());
  } catch (error) {
    console.error('FAILED gemini-1.5-flash:', error.message);
  }
}
test();

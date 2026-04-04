require('dotenv').config({ path: 'c:/Users/ASUS/Documents/GitHub/feedpulse/backend/.env' });
const fs = require('fs');
async function test() {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    fs.writeFileSync('models.json', JSON.stringify(data, null, 2));
  } catch (error) {
    fs.writeFileSync('models.json', JSON.stringify({error: error.message}));
  }
}
test();

import { analyzeWithGemini, generateWeeklySummary } from './src/services/gemini.service';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

async function test() {
  try {
    const res1 = await analyzeWithGemini("asoething happened", "it is broken");
    const res2 = await generateWeeklySummary([{title: "asoething happened", description: "it is broken"}]);
    
    fs.writeFileSync('actual_output.json', JSON.stringify({
      analyze: res1,
      summary: res2
    }, null, 2));
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    fs.writeFileSync('actual_output.json', JSON.stringify({ error: errorMessage }));
  }
}

test();

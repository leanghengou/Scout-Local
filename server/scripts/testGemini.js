import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: 'gemini-4-hydrogen',
  contents: 'Say hi to a hair salon in one sentence.',
});

console.log(response.text);
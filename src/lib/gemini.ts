import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('Warning: GEMINI_API_KEY is not defined in environment variables.');
}

export const genAI = new GoogleGenerativeAI(apiKey || 'placeholder-key');

// Using gemini-3.5-flash (active model in 2026 for free tier keys)
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash';
export const FALLBACK_GEMINI_MODEL = 'gemini-2.0-flash';

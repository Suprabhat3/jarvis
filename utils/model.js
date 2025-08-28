import 'dotenv/config';
import { createOpenAI } from '@ai-sdk/openai';
import { aisdk } from '@openai/agents-extensions';
import { google } from '@ai-sdk/google';

const openai = createOpenAI({
    baseURL: "https://api.groq.com/openai/v1",
    apiKey: process.env.GROQ_API_KEY
});

const client = createOpenAI({
 baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
})

export const model = aisdk(google("gemini-2.5-flash"));


export const image = aisdk(client("google/gemini-2.5-flash-image-preview:free"));
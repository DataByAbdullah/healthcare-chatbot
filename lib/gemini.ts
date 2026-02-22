import { GoogleGenerativeAI } from "@google/generative-ai";

export function createClient(apiKey: string) {
  return new GoogleGenerativeAI(apiKey);
}

const TEXT_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash-exp",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-flash-8b",
  "gemini-1.5-flash-latest",
  "gemini-1.5-pro",
  "gemini-1.5-pro-latest",
  "gemini-pro",
];

const VISION_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash-exp",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-flash-8b",
  "gemini-1.5-flash-latest",
  "gemini-1.5-pro",
  "gemini-1.5-pro-latest",
  "gemini-pro-vision",
];

export async function generateText(client: GoogleGenerativeAI, prompt: string) {
  let lastError: any = null;
  let rateLimitError: any = null;

  for (const name of TEXT_MODELS) {
    try {
      console.log(`Trying model: ${name}`);
      const model = client.getGenerativeModel({ model: name });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (err: any) {
      console.error(`Model ${name} failed:`, err.message || err);
      const msg = String(err?.message || err);
      if (msg.includes("429")) {
        rateLimitError = err;
      }
      lastError = err;
      continue;
    }
  }
  
  // Prefer rate limit error over 404s, as it means at least one model exists but is busy
  if (rateLimitError) throw rateLimitError;
  throw lastError || new Error("No available text model succeeded");
}

export async function generateVision(
  client: GoogleGenerativeAI,
  prompt: string,
  imagePart: any
) {
  let lastError: any = null;
  let rateLimitError: any = null;

  for (const name of VISION_MODELS) {
    try {
      console.log(`Trying vision model: ${name}`);
      const model = client.getGenerativeModel({ model: name });
      const result = await model.generateContent([prompt, imagePart]);
      const response = await result.response;
      return response.text();
    } catch (err: any) {
      console.error(`Vision Model ${name} failed:`, err.message || err);
      const msg = String(err?.message || err);
      if (msg.includes("429")) {
        rateLimitError = err;
      }
      lastError = err;
      continue;
    }
  }
  
  if (rateLimitError) throw rateLimitError;
  throw lastError || new Error("No available vision model succeeded");
}

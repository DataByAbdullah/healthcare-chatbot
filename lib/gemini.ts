import { GoogleGenerativeAI } from "@google/generative-ai";

export function createClient(apiKey: string) {
  return new GoogleGenerativeAI(apiKey);
}

const TEXT_MODELS = [
  "gemini-2.5-flash",
  "gemini-1.5-pro-latest",
  "gemini-1.5-flash-latest",
  "gemini-1.5-pro",
  "gemini-1.5-flash",
  "gemini-pro",
];

const VISION_MODELS = [
  "gemini-2.5-flash",
  "gemini-1.5-pro-latest",
  "gemini-1.5-flash-latest",
  "gemini-1.5-pro",
  "gemini-1.5-flash",
  "gemini-pro-vision",
  "gemini-1.0-pro-vision",
];

export async function generateText(client: GoogleGenerativeAI, prompt: string) {
  let lastError: any = null;
  for (const name of TEXT_MODELS) {
    try {
      const model = client.getGenerativeModel({ model: name });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (err: any) {
      lastError = err;
      continue;
    }
  }
  throw lastError || new Error("No available text model succeeded");
}

export async function generateVision(
  client: GoogleGenerativeAI,
  prompt: string,
  imagePart: any
) {
  let lastError: any = null;
  for (const name of VISION_MODELS) {
    try {
      const model = client.getGenerativeModel({ model: name });
      const result = await model.generateContent([prompt, imagePart]);
      const response = await result.response;
      return response.text();
    } catch (err: any) {
      lastError = err;
      continue;
    }
  }
  throw lastError || new Error("No available vision model succeeded");
}

import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateVision } from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing GOOGLE_API_KEY" }, { status: 500 });
    }
    const genAI = new GoogleGenerativeAI(apiKey);

    const body = await req.json();
    const { imageBase64, mimeType, prompt } = body as {
      imageBase64?: string;
      mimeType?: string;
      prompt?: string;
    };

    if (!imageBase64 || !mimeType) {
      return NextResponse.json({ error: "Image data (base64) and mimeType are required" }, { status: 400 });
    }
    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType,
      },
    };

    let text: string;
    try {
      text = await generateVision(genAI, prompt, imagePart);
    } catch (err: any) {
      const msg = String(err?.message || err);
      if (msg.includes("429")) {
        return NextResponse.json({ error: "Rate limit exceeded. Please wait and add billing to your Google AI Studio project." }, { status: 429 });
      }
      if (msg.includes("404")) {
        return NextResponse.json({ error: "Selected model is unavailable for this API key. Try again later or update to supported models." }, { status: 502 });
      }
      throw err;
    }

    return NextResponse.json({ result: text });
  } catch (error: any) {
    console.error("Error processing image:", error);
    return NextResponse.json(
      { error: `Failed to process image: ${error.message || String(error)}` },
      { status: 500 }
    );
  }
}

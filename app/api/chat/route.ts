import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateText } from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing GOOGLE_API_KEY" }, { status: 500 });
    }
    const genAI = new GoogleGenerativeAI(apiKey);

    const body = await req.json();
    const { question, history } = body as {
      question?: string;
      history?: Array<{ role: "user" | "assistant"; content: string }>;
    };

    if (!question || question.trim().length === 0) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    const historyText =
      (history || [])
        .slice(-10)
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
        .join("\n") || "";

    const prompt = `
You are Smart Nutrition Analyzer Chatbot.
Answer user health and nutrition questions accurately and concisely.
If information is uncertain, say you don't know.
Prefer short, practical bullets where helpful.

${historyText ? historyText + "\n" : ""}
User: ${question}
Assistant:
`.trim();

    let text: string;
    try {
      text = await generateText(genAI, prompt);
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
    console.error("Error generating chat response:", error);
    return NextResponse.json(
      { error: `Failed to generate chat response: ${error.message || String(error)}` },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { generateText } from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing GOOGLE_API_KEY" }, { status: 500 });
    }
    const genAI = new GoogleGenerativeAI(apiKey);
    const body = await req.json();
    const { bmiData } = body;

    if (!bmiData) {
      return NextResponse.json({ error: "BMI Data is required" }, { status: 400 });
    }

    const prompt = `
You are a health advisor. Based on this BMI data, provide CONCISE and ACTIONABLE advice:

BMI: ${bmiData.bmi}
Category: ${bmiData.category}
Current Weight: ${bmiData.weight}
Ideal Weight: ${bmiData.ideal_min}-${bmiData.ideal_max} ${bmiData.unit}
Age: ${bmiData.age}, Gender: ${bmiData.gender}

Provide ONLY:

**HEALTH STATUS:**
- One sentence summary of their BMI status

**DAILY CALORIE TARGET:**
- Specific calorie range (e.g., 1500-1800 kcal)

**DIET TIPS (3-4 bullets only):**
- Practical, specific food suggestions

**EXERCISE PLAN (3-4 bullets only):**
- Specific exercises with duration
- Example: "Walk 30 min daily" or "Strength training 3x/week"

**WEEKLY GOAL:**
- One realistic, measurable goal

Keep it SHORT, PRACTICAL, and ACTION-FOCUSED. No long explanations or theory.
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
    console.error("Error generating advice:", error);
    return NextResponse.json(
      { error: `Failed to generate advice: ${error.message || String(error)}` },
      { status: 500 }
    );
  }
}

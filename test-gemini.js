const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: '.env' });

const apiKey = process.env.GOOGLE_API_KEY;
console.log("Checking API Key:", apiKey ? "Present" : "Missing");

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log("Testing gemini-1.5-flash...");
    const result = await model.generateContent("Hello, are you working?");
    const response = await result.response;
    console.log("gemini-1.5-flash success:", response.text());
  } catch (error) {
    console.error("gemini-1.5-flash failed:", error.message);
  }

  try {
    console.log("\nListing available models...");
    // Note: listModels is not directly available on the client instance in some versions, 
    // but let's try to infer availability by iterating common ones.
    const modelsToCheck = [
      "gemini-2.5-flash",
      "gemini-2.0-flash-exp",
      "gemini-2.0-flash",
      "gemini-1.5-flash",
      "gemini-1.5-pro",
      "gemini-pro"
    ];

    for (const modelName of modelsToCheck) {
      try {
        console.log(`Trying ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        await model.generateContent("Test");
        console.log(`✅ ${modelName} is AVAILABLE`);
      } catch (e) {
        console.log(`❌ ${modelName} failed: ${e.message}`);
      }
    }

  } catch (error) {
    console.error("Global error:", error);
  }
}

listModels();
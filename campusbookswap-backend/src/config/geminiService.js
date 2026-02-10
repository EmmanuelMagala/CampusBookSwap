import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "models/gemini-2.5-flash"
});

export async function getGeminiResponse(userMessage, context = []) {
  const prompt = `
You are a helpful assistant for a campus book swapping application.

Context:
${context.join("\n")}

User message:
${userMessage}
  `;

  const result = await model.generateContent(prompt);
  return result.response.text();
}

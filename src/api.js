import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

/**
 * Fetches financial analysis from Gemini 3.
 * @param {string} prompt - The prompt to send to the model.
 * @returns {Promise<string>} - The generated text response.
 */
export async function fetchFinancialAnalysis(prompt) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

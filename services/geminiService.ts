
import { GoogleGenAI } from "@google/genai";

/**
 * Analyzes financial performance data using the Gemini 3 Pro model.
 * Provides deep insights into risks, trends, and strategic FP&A recommendations.
 */
export const analyzeFinancialData = async (data: any): Promise<string> => {
  // Directly initialize GoogleGenAI with process.env.API_KEY.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    As a world-class FP&A analyst, analyze the following financial performance data.
    Identify key risks, positive trends, and provide 3 strategic recommendations.
    
    Data Context:
    ${JSON.stringify(data, null, 2)}
    
    Format the response in clean Markdown.
  `;

  try {
    // Using gemini-3-pro-preview for complex text tasks involving reasoning and financial analysis.
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        // Optional thinking budget to enhance the model's analytical depth.
        thinkingConfig: { thinkingBudget: 4000 }
      },
    });
    // Accessing .text directly as a property from GenerateContentResponse.
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Failed to generate AI analysis. Check console for details.";
  }
};

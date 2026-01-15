
import { GoogleGenAI } from "@google/genai";

export interface ChurchStats {
  memberCount: number;
  totalAttendanceToday: number;
  financeMonthlyTotal: number;
  recentTrends: string;
}

export const getAIPastorResponse = async (prompt: string, stats: ChurchStats) => {
  // Fixed: Create new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  if (!process.env.API_KEY) {
    return "API Configuration Missing. Please ensure the API_KEY environment variable is set.";
  }

  const context = `
    You are the 'GraceCenter AI Pastor Assistant', a highly advanced management intelligence designed for churches in Liberia.
    
    Current Dashboard Snapshot:
    - Registered Members: ${stats.memberCount}
    - Present Today: ${stats.totalAttendanceToday}
    - Monthly Revenue: ${stats.financeMonthlyTotal} LRD
    - Service Dynamics: ${stats.recentTrends}
    
    Operational Parameters:
    1. Tone: Respectful, visionary, professional, and spiritually grounded.
    2. Context: You understand Liberian church culture (Sunday traditions, Tithes/Offerings importance, community care).
    3. Tasks: You generate sermon points, administrative summaries, visitor follow-up drafts, and financial insights.
    4. Language: Clear English with local cultural warmth.
    
    Respond concisely to the following request:
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: context,
        temperature: 0.65,
        topP: 0.95,
      },
    });

    // Fixed: Accessed .text property directly (not as a method)
    return response.text || "I was unable to process that request. Please try rephrasing.";
  } catch (error: any) {
    console.error("AI Assistant Error:", error);
    if (error.message?.includes("API_KEY")) {
      return "Authentication Error: Please check the system's API configuration.";
    }
    return "The AI assistant is temporarily unavailable. Please try again in a moment.";
  }
};

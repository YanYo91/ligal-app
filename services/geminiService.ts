import { GoogleGenAI, Type } from "@google/genai";
import { AI_PROMPTS } from '../constants';
import { Lead } from '../types';

// FIX: Initialize GoogleGenAI directly with the environment variable as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface AnalysisResult {
  score: number;
  reasoning: string;
  estimated_value: string;
  suggested_action: string;
}

export const analyzeLeadWithGemini = async (description: string, practiceArea: string): Promise<AnalysisResult> => {
  try {
    const modelId = 'gemini-3-flash-preview';
    const prompt = `${AI_PROMPTS.SCORE_LEAD} "${description}" (Area: ${practiceArea})`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
            estimated_value: { type: Type.STRING },
            suggested_action: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Error analyzing lead:", error);
    return {
      score: 0,
      reasoning: "שגיאה בניתוח הנתונים",
      estimated_value: "לא ידוע",
      suggested_action: "בדיקה ידנית"
    };
  }
};

export const draftResponseWithGemini = async (lead: Lead): Promise<string> => {
  try {
    const modelId = 'gemini-3-flash-preview';
    const prompt = `${AI_PROMPTS.DRAFT_EMAIL} ${lead.name}. \nCase Details: ${lead.description}\nPractice Area: ${lead.practiceArea}`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    return response.text || "לא ניתן היה לייצר תשובה.";
  } catch (error) {
    console.error("Error drafting response:", error);
    return "שגיאה ביצירת תשובה אוטומטית.";
  }
};

export const chatWithLeadsData = async (question: string, leads: Lead[]): Promise<string> => {
  try {
    const modelId = 'gemini-3-flash-preview';
    // Simplify data for token efficiency
    const simplifiedData = leads.map(l => ({
      status: l.status,
      area: l.practiceArea,
      desc: l.description,
      val: l.estimatedValue,
      date: l.date
    }));
    
    const prompt = `${AI_PROMPTS.CHAT_DATA} ${JSON.stringify(simplifiedData)} \n\nUser Question: ${question}`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    return response.text || "לא הצלחתי לענות על השאלה.";
  } catch (error) {
    console.error("Error chatting with data:", error);
    return "אירעה שגיאה בעיבוד השאלה שלך.";
  }
};
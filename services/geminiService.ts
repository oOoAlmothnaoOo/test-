
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { Recipe } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRecipeFromPrompt = async (prompt: string): Promise<Recipe> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a high-quality recipe for: ${prompt}. Return the response in valid JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
          prepTime: { type: Type.STRING },
          cookTime: { type: Type.STRING },
          servings: { type: Type.NUMBER },
          difficulty: { type: Type.STRING },
          calories: { type: Type.NUMBER }
        },
        required: ["title", "description", "ingredients", "instructions", "prepTime", "cookTime", "servings", "difficulty", "calories"]
      }
    }
  });

  return JSON.parse(response.text || '{}') as Recipe;
};

export const scanIngredientsFromImage = async (base64Image: string): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        { text: "List the food ingredients you see in this image. Return as a simple JSON array of strings." }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  return JSON.parse(response.text || '[]') as string[];
};

export const setupLiveChefSession = async (callbacks: any) => {
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks,
    config: {
      responseModalities: ['AUDIO' as any],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
      systemInstruction: 'You are a Michelin-star chef helping the user cook. Be encouraging, clear, and focused on technique. Keep instructions concise for a kitchen environment.',
    },
  });
};

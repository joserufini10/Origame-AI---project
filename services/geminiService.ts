import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AIModel } from '../types';

// Initialize the Gemini API client
// The API key must be obtained exclusively from the environment variable process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAIResponse = async (
  prompt: string,
  modelProfile: AIModel,
  imageBase64?: string | null
): Promise<string> => {
  // Select the appropriate model based on task complexity and type.
  // We use gemini-2.5-flash for basic tasks and vision (image analysis),
  // and gemini-3-pro-preview for complex reasoning/coding.
  // gemini-2.5-flash-image is for image generation, not image analysis (vision).
  
  let modelName = 'gemini-2.5-flash';
  
  // Map UI personas to actual models based on guidelines
  if (['claude', 'deepseek', 'blackbox'].includes(modelProfile.id)) {
    modelName = 'gemini-3-pro-preview';
  }

  const contents: any = {
    role: 'user',
    parts: []
  };

  // Add image if present
  if (imageBase64) {
    // Extract mime type from data URL or default to jpeg
    const mimeType = imageBase64.split(';')[0].split(':')[1] || 'image/jpeg';
    const base64Data = imageBase64.split(',')[1];
    
    contents.parts.push({
      inlineData: {
        mimeType: mimeType,
        data: base64Data
      }
    });
  }

  // Add text prompt
  contents.parts.push({
    text: prompt
  });

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelName,
      contents: contents,
      config: {
        systemInstruction: modelProfile.systemInstruction,
        temperature: 0.7,
      }
    });

    if (!response.text) {
        throw new Error("Empty response from AI");
    }

    return response.text;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateChatTitle = async (
  userMessage: string,
  aiMessage: string
): Promise<string> => {
  try {
    const prompt = `Generate a very short, concise title (max 5 words) for a conversation that starts with:
User: ${userMessage.slice(0, 100)}...
AI: ${aiMessage.slice(0, 100)}...
Title:`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { 
        maxOutputTokens: 20,
        temperature: 0.5
      }
    });

    let title = response.text || "";
    // Remove quotes and whitespace
    title = title.replace(/^["']|["']$/g, '').trim();
    if (title.length > 40) title = title.slice(0, 40) + "...";
    
    return title || "Nova Conversa";
  } catch (error) {
    console.warn("Title generation failed", error);
    return userMessage.slice(0, 30);
  }
};
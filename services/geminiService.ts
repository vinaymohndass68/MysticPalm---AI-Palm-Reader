
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { PalmReading } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzePalm = async (imageBase64: string): Promise<PalmReading> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze this palm image with the depth of a master palmist, focusing specifically on life's major milestones including marriage and long-term unions.
    
    Examine with high precision:
    1. Marriage Lines (Union Lines): Count, depth, and direction.
    2. Heart Line: Emotional capacity and compatibility.
    3. Major Lines: Head, Life, and Fate lines. For each, provide specific advice.
    4. Minor Lines: Sun line, Girdle of Venus, Health line, etc. For each, provide specific advice.
    5. Special Markers: Mystic Cross, Marriage forks, etc.
    
    Provide a detailed, mystical reading. In the relationship analysis section, provide a specific 'marriageAdvice' field containing spiritual or practical guidance specifically for the user's romantic path based on the markers found.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      overallCharacter: {
        type: Type.STRING,
        description: "A summary of character and temperament."
      },
      majorLines: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            meaning: { type: Type.STRING },
            advice: { type: Type.STRING }
          },
          required: ["name", "description", "meaning", "advice"]
        }
      },
      minorLines: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            meaning: { type: Type.STRING },
            advice: { type: Type.STRING }
          },
          required: ["name", "description", "meaning", "advice"]
        }
      },
      mountsAndPlains: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            meaning: { type: Type.STRING }
          },
          required: ["name", "description", "meaning"]
        }
      },
      relationshipAnalysis: {
        type: Type.OBJECT,
        properties: {
          marriageLines: { type: Type.STRING },
          description: { type: Type.STRING },
          marriagePrediction: { type: Type.STRING },
          marriageAdvice: { type: Type.STRING, description: "Specific advice for romantic unions and marriage." }
        },
        required: ["marriageLines", "description", "marriagePrediction", "marriageAdvice"]
      },
      wristLines: {
        type: Type.OBJECT,
        properties: {
          rascetaLines: { type: Type.STRING },
          description: { type: Type.STRING }
        },
        required: ["rascetaLines", "description"]
      },
      specialMarkers: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            meaning: { type: Type.STRING }
          },
          required: ["name", "description", "meaning"]
        }
      },
      lifePrediction: {
        type: Type.STRING,
      },
      advice: {
        type: Type.STRING,
      }
    },
    required: ["overallCharacter", "majorLines", "minorLines", "mountsAndPlains", "relationshipAnalysis", "wristLines", "specialMarkers", "lifePrediction", "advice"]
  };

  try {
    const result: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: imageBase64.split(',')[1]
            }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    if (!result.text) {
      throw new Error("No response from AI");
    }

    return JSON.parse(result.text);
  } catch (error) {
    console.error("Palm Analysis Error:", error);
    throw error;
  }
};

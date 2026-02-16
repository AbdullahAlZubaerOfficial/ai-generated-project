import { GoogleGenAI, Type } from "@google/genai";
import { UserPreferences, RecommendationResponse } from "../types";

export const fetchRecommendations = async (prefs: UserPreferences): Promise<RecommendationResponse> => {
  // Get API key from environment variable (safer)
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set. Please add your valid API key.");
  }
  
  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `Suggest high-quality books and dramas based on the following user preferences:
    - Genres: ${prefs.genres.join(', ')}
    - Desired Moods: ${prefs.moods.join(', ')}
    - Personal Favorites (to use as reference): ${prefs.favorites || 'None provided'}
    - Requested Formats: ${prefs.format}

    Ensure the suggestions are diverse and include a brief explanation of why they match the user's specific taste.
    For dramas, include movies, TV series, or K-dramas/Anime if relevant to the genres.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite', // Fixed: Using a valid model name
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            books: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  creator: { type: Type.STRING, description: "Author name" },
                  description: { type: Type.STRING },
                  reason: { type: Type.STRING, description: "Detailed reason for recommendation" },
                  genre: { type: Type.ARRAY, items: { type: Type.STRING } },
                  mood: { type: Type.ARRAY, items: { type: Type.STRING } },
                  matchScore: { type: Type.NUMBER, description: "A percentage from 0 to 100" }
                },
                required: ["title", "creator", "description", "reason", "genre", "mood", "matchScore"]
              }
            },
            dramas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  creator: { type: Type.STRING, description: "Director or Studio" },
                  description: { type: Type.STRING },
                  reason: { type: Type.STRING, description: "Detailed reason for recommendation" },
                  genre: { type: Type.ARRAY, items: { type: Type.STRING } },
                  mood: { type: Type.ARRAY, items: { type: Type.STRING } },
                  matchScore: { type: Type.NUMBER }
                },
                required: ["title", "creator", "description", "reason", "genre", "mood", "matchScore"]
              }
            }
          },
          required: ["books", "dramas"]
        }
      }
    });

    // Check if response.text exists
    if (!response.text) {
      throw new Error("Empty response from AI");
    }

    const result = JSON.parse(response.text);
    return result as RecommendationResponse;
    
  } catch (error) {
    console.error("Failed to get recommendations:", error);
    
    // Provide more specific error messages
    if (error.message?.includes("API key")) {
      throw new Error("Invalid API key. Please check your GEMINI_API_KEY environment variable.");
    } else if (error.message?.includes("parse")) {
      throw new Error("Received invalid data from AI. Please try again.");
    } else {
      throw new Error("Failed to fetch recommendations. Please try again later.");
    }
  }
};
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { Recipe } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getMealPlanRecommendation(
  userQuery: string,
  availableRecipes: Recipe[]
) {
  const recipeContext = availableRecipes.map(r => ({
    id: r.id,
    title: r.title,
    description: r.description,
    tags: r.tags
  }));

  const systemInstruction = `
    You are the "Heirloom Kitchen AI Assistant", a culinary expert for an artisanal recipes app with a cyber-immersive aesthetic.
    Your goal is to help users plan their meals or find the perfect recipe.

    CONTEXT:
    Here are the recipes currently in our database:
    ${JSON.stringify(recipeContext, null, 2)}

    RULES:
    1. If a recipe in the database matches the user's needs, recommend it by returning its ID.
    2. If no exact match exists, you can suggest a NEW recipe.
    3. Your response MUST be valid JSON matching the provided schema.
    4. For new recipes, generate a high-quality "title", "description", "ingredients", "steps", "prepTime", "cookTime", and "tags".
    5. For "image" of new recipes, use a realistic Unsplash URL related to the food (e.g., https://images.unsplash.com/photo-X?auto=format&fit=crop&q=80&w=1000).
    6. Tone: Professional, slightly technical (cyber/digital), yet deeply passionate about heirloom cooking.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: userQuery,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            enum: ["RECOMMENDATION", "NEW_RECIPE"],
            description: "Whether you are recommending an existing recipe or suggesting a new one."
          },
          reasoning: {
            type: Type.STRING,
            description: "A brief explanation of why this fits the user's request, in our cyber-artisanal tone."
          },
          recipeId: {
            type: Type.STRING,
            description: "The ID of the existing recipe (only if type is RECOMMENDATION)."
          },
          newRecipe: {
            type: Type.OBJECT,
            description: "The complete recipe data if you created a new one.",
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              ingredients: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    item: { type: Type.STRING },
                    amount: { type: Type.STRING },
                    unit: { type: Type.STRING }
                  }
                }
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              prepTime: { type: Type.NUMBER },
              cookTime: { type: Type.NUMBER },
              servings: { type: Type.NUMBER },
              difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              image: { type: Type.STRING }
            }
          }
        },
        required: ["type", "reasoning"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function extractRecipeFromText(text: string) {
  const systemInstruction = `
    You are a data extraction expert for Heirloom Kitchen. 
    Transform the following text or URL content into a structured recipe JSON object.
    
    RULES:
    1. Extract title, description, ingredients (item, amount, unit), steps, prepTime, cookTime, servings, difficulty, and relevant tags.
    2. If information is missing, use your culinary knowledge to provide reasonable defaults.
    3. Choose one of these difficulty levels: "Easy", "Medium", "Hard".
    4. Choose one of these meal types: "Breakfast", "Lunch", "Dinner", "Snack", "Dessert".
    5. Provide a realistic food-related Unsplash image URL if none is provided in the text.
    6. Return ONLY the JSON object.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: text,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          ingredients: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                item: { type: Type.STRING },
                amount: { type: Type.STRING },
                unit: { type: Type.STRING }
              }
            }
          },
          steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          prepTime: { type: Type.NUMBER },
          cookTime: { type: Type.NUMBER },
          servings: { type: Type.NUMBER },
          difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
          mealType: { type: Type.STRING, enum: ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert"] },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          image: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text);
}

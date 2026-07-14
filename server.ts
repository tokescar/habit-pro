import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;
const HOST = "0.0.0.0";

async function startServer() {
  const app = express();
  app.use(express.json());

  // Safe lazy initializer for Gemini Client
  const getGeminiClient = () => {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY" || key === "") {
      return null;
    }
    return new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  };

  // API Route for personalized habit suggestions
  app.post("/api/suggest-habits", async (req, res) => {
    try {
      const { existingHabits = [], profile = {} } = req.body;

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(400).json({
          error: "Gemini API key is not configured. Please add GEMINI_API_KEY in the Secrets panel."
        });
      }

      const prompt = `
        You are an elite behavioral science and habits coach (like James Clear or BJ Fogg).
        Recommend exactly 3 highly personalized, creative, and realistic habits for a user to adopt.

        User Profile:
        - Name: ${profile.name || "User"}
        - Primary Focus Area: ${profile.preferences?.focusArea || "General wellbeing and personal productivity"}
        - Target Daily Habits Goal: ${profile.preferences?.dailyHabitGoal || 3} habits per day
        - Behavior Notes & Personal Context: ${profile.behaviorNotes || "No notes provided."}

        Existing Habits Currently Tracked (Do not suggest exact duplicates of these):
        ${existingHabits.length > 0 ? existingHabits.map((h: any) => `- ${h.name} (${h.category}): ${h.description}`).join("\n") : "No habits are currently tracked yet."}

        Instructions:
        1. Design extremely actionable, atomic micro-habits. For example, instead of "Meditate", suggest "One-Minute Breath: Take three deep conscious breaths when opening your laptop."
        2. Keep them highly contextual to their Focus Area.
        3. Accommodate any struggles or strengths mentioned in their "Behavior Notes" (e.g., if they struggle with waking up early, suggest evening winding-down habits rather than early morning gym sessions).
        4. Populate the fields with standard categories, difficulty, frequency, and custom schedule suggestions.
        5. Provide an encouraging, science-backed explanation for why this custom habit will change their life in the "reason" field.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a professional life coach and behavioral scientist specializing in building high-yield habit systems using positive reinforcement and micro-habits. Your output must match the requested JSON schema exactly.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Atomic name of the suggested habit." },
                description: { type: Type.STRING, description: "Actionable, specific habit execution instructions." },
                category: { 
                  type: Type.STRING, 
                  description: "Must be exactly one of: 'health', 'fitness', 'mind', 'productivity', 'finance', 'creative', 'other'" 
                },
                frequency: { 
                  type: Type.STRING, 
                  description: "Must be exactly one of: 'daily', 'weekly', 'custom'" 
                },
                scheduledDays: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Recommended weekly schedule days. e.g. ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']"
                },
                timeOfDay: { 
                  type: Type.STRING, 
                  description: "Must be exactly one of: 'morning', 'afternoon', 'evening', 'anytime'" 
                },
                difficulty: { 
                  type: Type.STRING, 
                  description: "Must be exactly one of: 'easy', 'medium', 'hard'" 
                },
                priority: { 
                  type: Type.STRING, 
                  description: "Must be exactly one of: 'low', 'medium', 'high'" 
                },
                reason: { type: Type.STRING, description: "Scientific and encouraging reason explaining why this matches their lifestyle constraints." }
              },
              required: ["name", "description", "category", "frequency", "scheduledDays", "timeOfDay", "difficulty", "priority", "reason"]
            }
          }
        }
      });

      const responseText = response.text || "[]";
      let suggestions = [];
      try {
        suggestions = JSON.parse(responseText);
      } catch (err) {
        console.error("Failed to parse Gemini suggestions JSON:", err, responseText);
        // Fallback simple suggestions in case of JSON parse failure
        suggestions = [
          {
            name: "Hydro-Start Morning",
            description: "Drink 16oz of room temperature water as soon as you wake up.",
            category: "health",
            frequency: "daily",
            scheduledDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            timeOfDay: "morning",
            difficulty: "easy",
            priority: "medium",
            reason: "Great first step to hydration and clearing brain fog instantly."
          }
        ];
      }

      res.json({ suggestions });
    } catch (error: any) {
      console.error("Error during AI recommendations generation:", error);
      res.status(500).json({ error: error.message || "Failed to generate suggestions" });
    }
  });

  // Serve Vite in development, static compiled client in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server successfully started on http://localhost:${PORT}`);
  });
}

startServer();

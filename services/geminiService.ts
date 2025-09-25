
import { GoogleGenAI, Type } from "@google/genai";
import { Schedule } from '../types';

// FIX: Aligned with Gemini API guidelines for initialization.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      team1: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "An array containing the names of the two players on the first team."
      },
      team2: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "An array containing the names of the two players on the second team."
      }
    },
    required: ["team1", "team2"]
  }
};

export async function generateSchedule(players: string[]): Promise<Schedule> {
  if (players.length < 4) {
    throw new Error("Cần ít nhất 4 người chơi để tạo lịch thi đấu đôi.");
  }
  
  const prompt = `You are a sports match scheduler. Your task is to generate a doubles (2 vs 2) badminton schedule for the following list of players: ${players.join(', ')}.
You must follow these rules strictly:
1. The number of players is N = ${players.length}.
2. You must generate exactly N matches in total.
3. Each player must participate in exactly 4 matches.
4. A player cannot be partnered with the same teammate more than once across all matches.
5. Opponents are not restricted; a player can play against another player multiple times.

Provide the output as a JSON object that strictly conforms to the provided schema. The output should be an array of match objects. Do not include any other text or explanations in your response, only the JSON array.`;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
        },
    });

    const textResponse = response.text.trim();
    const schedule = JSON.parse(textResponse);
    
    // Basic validation of the response
    if (!Array.isArray(schedule) || schedule.length === 0) {
      throw new Error("API returned an invalid schedule format.");
    }

    return schedule as Schedule;

  } catch (error) {
    console.error("Error generating schedule:", error);
    throw new Error("Không thể tạo lịch thi đấu. Vui lòng thử lại.");
  }
}

import { GoogleGenAI } from "@google/genai";
import { Movie } from "../types";

let ai: GoogleGenAI | null = null;

function getAI() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY topilmadi");
      return null;
    }
    ai = new GoogleGenAI({ apiKey });
  }
  return ai;
}

export const aiService = {
  async getMovieRecommendations(likedMovies: Movie[], mood?: string) {
    const genAI = getAI();
    if (!genAI) return null;

    const titles = likedMovies.map(m => m.title).join(", ");
    
    let prompt = `Men quyidagi kinolarni yoqtiraman: ${titles}. `;
    if (mood) {
      prompt += `Hozirgi kayfiyatim: ${mood}. `;
    }
    prompt += `Menga shu kinolar va kayfiyatimga asoslanib 5 ta kino tavsiya qil.
    Faqatgina kino nomlarini vergul bilan ajratib qaytar. Boshqa hech narsa yozma.
    Format: Kino nomi, Kino nomi, ...`;

    try {
      const response = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      return response.text.split(",").map(t => t.trim());
    } catch (error) {
      console.error("AI Recommendation error:", error);
      return null;
    }
  }
};

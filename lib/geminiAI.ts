import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

export interface AISummary {
  summary: string;
  keyPoints: string[];
}

export const generateAISummary = async (
  title: string,
  description: string,
  content: string
): Promise<AISummary | null> => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error("EXPO_PUBLIC_GEMINI_API_KEY is not set");
    }
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

    const cleanContent = content
      .replace(/\[.*?\]/g, "")
      .replace(/\n+/g, " ")
      .trim()
      .substring(0, 3000);

    const prompt = `You are an objective news analyst. Analyze this news article and provide a balanced, unbiased summary.

    Article Title: ${title}
    Article Description: ${description}
    Article Content: ${cleanContent}

    Instructions:
    1. Provide a neutral, factual summary (2-3 sentences, 40-60 words)
    2. List 4-6 key points as bullet points (each 10-20 words)
    3. Maintain objectivity - avoid sensationalism, bias, or opinion
    4. Present multiple perspectives when applicable
    5. Focus on facts, not speculation
    6. Do not add personal interpretation or judgment
    7. Use clear, accessible language

    Format your response EXACTLY as follows (no JSON, just plain text):

    SUMMARY:
    [Your 2-3 sentence summary here]

    KEY POINTS:
    • [First key point]
    • [Second key point]
    • [Third key point]
    • [Fourth key point]
    • [Additional points if relevant]

    Important: Be objective and balanced. Avoid loaded language, emotional framing, or presenting one-sided narratives.`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    if (!text) {
      throw new Error("No Response from Gemini AI");
    }

    // Parse the response
    const summaryMatch = text.match(/SUMMARY:\s*([\s\S]*?)(?=KEY POINTS:|$)/i);
    const keyPointsMatch = text.match(/KEY POINTS:\s*([\s\S]*?)$/i);

    if (summaryMatch && keyPointsMatch) {
      const summary = summaryMatch[1].trim();
      const keyPointsText = keyPointsMatch[1].trim();

      // Extract bullet points
      const keyPoints = keyPointsText
        .split(/\n/)
        .map((line) => line.trim())
        .filter(
          (line) =>
            line.startsWith("•") || line.startsWith("-") || line.startsWith("*")
        )
        .map((line) => line.replace(/^[•\-\*]\s*/, "").trim())
        .filter((line) => line.length > 0);

      if (summary && keyPoints.length >= 3) {
        return {
          summary,
          keyPoints,
        };
      }
    }

    // Fallback: just return the raw text formatted
    const lines = text.split("\n").filter((line) => line.trim());
    if (lines.length >= 4) {
      return {
        summary: lines.slice(0, 2).join(" "),
        keyPoints: lines.slice(2).filter((l) => l.trim().length > 0),
      };
    }

    console.error("Could Not Parse AI Response");
    return null;
  } catch (error: any) {
    console.error("Error Generating AI Summary:", error);
    console.error("Error Details:", error.message);
    return null;
  }
};

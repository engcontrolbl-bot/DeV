import { GoogleGenAI, Type } from "@google/genai";
import { MCQ } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const questionSchema = {
    type: Type.OBJECT,
    properties: {
        id: { type: Type.STRING, description: "A unique identifier for the question (e.g., using UUID v4 format)." },
        question: { type: Type.STRING, description: "The main text of the question." },
        options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "An array of 4 string options for the multiple-choice question."
        },
        answer: { type: Type.INTEGER, description: "The 0-based index of the correct option in the 'options' array." },
        explanation: { type: Type.STRING, description: "A brief explanation for why the answer is correct." }
    },
     required: ["id", "question", "options", "answer", "explanation"]
};

export const generateContentStream = async (prompt: string) => {
    if (!API_KEY) {
        throw new Error("API key for Gemini is not configured.");
    }

    try {
        const responseStream = await ai.models.generateContentStream({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return responseStream;
    } catch (error) {
        console.error("Error generating content with Gemini API:", error);
        throw new Error("Failed to generate content. Please check your prompt and try again.");
    }
};

export const generateMcqs = async (topic: string, count: number): Promise<MCQ[]> => {
    if (!API_KEY) {
        throw new Error("API key for Gemini is not configured.");
    }
  
    const prompt = `Generate ${count} multiple-choice questions about the following topic: "${topic}". Each question must have exactly 4 options. Ensure the response is a valid JSON array.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: questionSchema
                }
            },
        });

        const jsonText = response.text;
        const generatedQuestions = JSON.parse(jsonText) as MCQ[];
        
        // Basic validation
        if (!Array.isArray(generatedQuestions)) {
            throw new Error("API did not return a valid array.");
        }

        return generatedQuestions;

    } catch (error) {
        console.error("Error generating questions with Gemini API:", error);
        throw new Error("Failed to generate questions. Please check the topic and try again.");
    }
};
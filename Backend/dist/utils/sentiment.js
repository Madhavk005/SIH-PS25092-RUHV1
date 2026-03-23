"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeSentiment = void 0;
const generative_ai_1 = require("@google/generative-ai");
const genAI = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyBCBz3wQu9Jjd_icCDZf-17CUO_O8IynwI");
const analyzeSentiment = async (text) => {
    if (!text)
        return { sentiment: "neutral", confidence: 0.5 };
    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
        });
        const prompt = `
Analyze the emotional sentiment of the following text representing a user's message in a mental health context.
Return ONLY a raw JSON object with two fields, without any markdown formatting or code blocks:
1. "sentiment": a single descriptive word for the primary emotion (e.g., "depressed", "anxious", "happy", "stressed", "angry", "neutral", "lonely").
2. "confidence": a number between 0.0 and 1.0 representing your confidence in this assessment.

Text to analyze: "${text}"
    `;
        const result = await model.generateContent(prompt);
        let responseText = result.response.text().trim();
        // Strip markdown code blocks if the model still returns them
        if (responseText.startsWith('\`\`\`json')) {
            responseText = responseText.replace(/^\`\`\`json/, '').replace(/\`\`\`$/, '').trim();
        }
        else if (responseText.startsWith('\`\`\`')) {
            responseText = responseText.replace(/^\`\`\`/, '').replace(/\`\`\`$/, '').trim();
        }
        const parsed = JSON.parse(responseText);
        return {
            sentiment: parsed.sentiment || "neutral",
            confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.8,
        };
    }
    catch (error) {
        console.error("Gemini Sentiment Analysis Error:", error);
        // Fallback to neutral if Gemini fails (e.g. rate limit)
        return { sentiment: "neutral", confidence: 0.5 };
    }
};
exports.analyzeSentiment = analyzeSentiment;

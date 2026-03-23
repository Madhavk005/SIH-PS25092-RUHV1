"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getChatHistory = exports.getChatSession = exports.getAllChatSessions = exports.getSessionHistory = exports.sendMessage = exports.createChatSession = void 0;
const ChatSession_1 = require("../models/ChatSession");
const generative_ai_1 = require("@google/generative-ai");
const uuid_1 = require("uuid");
const logger_1 = require("../utils/logger");
const client_1 = require("../inngest/client");
const User_1 = require("../models/User");
const mongoose_1 = require("mongoose");
const sentiment_1 = require("../utils/sentiment");
// Initialize Gemini API
const genAI = new generative_ai_1.GoogleGenerativeAI(process.env.GEMINI_API_KEY || "AIzaSyBCBz3wQu9Jjd_icCDZf-17CUO_O8IynwI");
// ═══ MindfulChat Crisis Detection ═══════════════════════════════════════
const CRISIS_KEYWORDS = [
    'suicide', 'suicidal', 'kill myself', 'end my life', 'want to die',
    'self-harm', 'self harm', 'hurt myself', 'cutting myself',
    'no reason to live', 'better off dead', 'ending it all',
    'overdose', 'jump off', 'hang myself', "don't want to live",
    'wish i was dead', 'i want to die', 'not worth living'
];
const CRISIS_RESPONSE = `🆘 **I'm really concerned about what you've shared, and I want you to know — you are not alone in this.**\n\nWhat you're feeling right now is temporary, even though it doesn't feel that way. Please reach out to one of these trained professionals who are available **24/7**:\n\n📞 **988 Suicide & Crisis Lifeline (US)**: Call or text **988**\n📞 **Crisis Text Line**: Text **HOME** to **741741**\n📞 **iCall (India)**: **9152987821**\n📞 **Vandrevala Foundation (India)**: **1860-2662-345**\n📞 **AASRA (India)**: **9820466726**\n🌐 **International Resources**: [IASP Crisis Centres](https://www.iasp.info/resources/Crisis_Centres/)\n\nThese counselors are trained, confidential, and free. **You matter**, and reaching out is a sign of incredible strength.\n\nI'm still here for you too — would you like to talk more about what you're going through? 💙`;
const detectCrisis = (message) => {
    const lowerMessage = message.toLowerCase();
    return CRISIS_KEYWORDS.some(keyword => lowerMessage.includes(keyword));
};
// ═══ MindfulChat Mood Assessment Flow ═══════════════════════════════════
const MOOD_QUESTIONS = {
    greeting: {
        message: `Hey there 💙 Before we begin, I'd love to understand how you're feeling so I can support you better.\n\n**How would you describe your mood right now?**`,
        quickReplies: [
            { label: '😔 Sad / Down', value: 'sad and down' },
            { label: '😰 Anxious / Worried', value: 'anxious and worried' },
            { label: '😤 Stressed / Overwhelmed', value: 'stressed and overwhelmed' },
            { label: '😡 Angry / Frustrated', value: 'angry and frustrated' },
            { label: '😢 Lonely / Isolated', value: 'lonely and isolated' },
            { label: '😊 Good / Okay', value: 'good and okay' },
            { label: '🤷 Not sure', value: 'not sure how I feel' }
        ]
    },
    q1_duration: {
        message: `I appreciate you sharing that. Understanding the bigger picture helps me support you better.\n\n**How long have you been feeling this way?**`,
        quickReplies: [
            { label: '📅 Just today', value: 'just today' },
            { label: '📅 A few days', value: 'a few days' },
            { label: '📅 A few weeks', value: 'a few weeks' },
            { label: '📅 Months or longer', value: 'months or longer' },
            { label: '🔄 It comes and goes', value: 'it comes and goes' }
        ]
    },
    q2_impact: {
        message: `That context really helps. One more important one:\n\n**How is this affecting your daily life?** (sleep, appetite, work, relationships — anything that's changed)`,
        quickReplies: [
            { label: '😴 Trouble sleeping', value: 'having trouble sleeping' },
            { label: '🍽️ Appetite changes', value: 'appetite has changed' },
            { label: '💼 Hard to focus at work', value: 'hard to focus at work or study' },
            { label: '👥 Withdrawing from people', value: 'withdrawing from people' },
            { label: '✅ Managing okay', value: 'managing okay for now' },
            { label: '😓 Everything feels harder', value: 'everything feels harder than usual' }
        ]
    },
    q3_support: {
        message: `Last question, and then we'll dive in:\n\n**Do you have anyone you can talk to about this?** (friends, family, therapist, anyone)`,
        quickReplies: [
            { label: '👥 Yes, I have support', value: 'yes I have people I can talk to' },
            { label: '🤔 Sort of, but it\'s complicated', value: 'sort of but it is complicated' },
            { label: '😔 Not really', value: 'not really, I don\'t have support' },
            { label: '🧑‍⚕️ I see a therapist', value: 'I am seeing a therapist' },
            { label: '🆕 This is my first time talking about it', value: 'this is my first time talking about it' }
        ]
    }
};
const buildAssessmentResponse = (moodState) => {
    const { mood, duration, impact, support } = moodState;
    let response = `Thank you for walking through that with me — it helps me understand where you're coming from. 💙\n\nHere's what I'm hearing:\n`;
    response += `• You're feeling **${mood || 'uncertain about your emotions'}**\n`;
    response += `• This has been going on for **${duration || 'some time'}**\n`;
    response += `• It's affecting you by **${impact || 'impacting your daily life'}**\n`;
    if (support && support.toLowerCase().includes('not really')) {
        response += `• You don't have much support right now — and that makes reaching out here even more meaningful\n`;
    }
    else if (support && support.toLowerCase().includes('therapist')) {
        response += `• You're working with a therapist, which is great — I'm here as an additional support\n`;
    }
    else if (support) {
        response += `• On the support side: **${support}**\n`;
    }
    response += `\nI'm here for you. You can vent, ask for a coping technique, or just chat. **What would be most helpful right now?** 🌿`;
    return response;
};
// ═══ Chat Controller Methods ═══════════════════════════════════
const createChatSession = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: "Unauthorized - User not authenticated" });
        }
        const userId = new mongoose_1.Types.ObjectId(req.user.id);
        const user = await User_1.User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const sessionId = (0, uuid_1.v4)();
        const greetingMessage = MOOD_QUESTIONS.greeting.message;
        const session = new ChatSession_1.ChatSession({
            sessionId,
            userId,
            startTime: new Date(),
            status: "active",
            moodState: { stage: 'greeting' },
            messages: [{
                    role: 'assistant',
                    content: greetingMessage,
                    timestamp: new Date(),
                    isCrisis: false
                }],
        });
        await session.save();
        res.status(201).json({
            message: "Chat session created successfully",
            sessionId: session.sessionId,
            response: greetingMessage,
            quickReplies: MOOD_QUESTIONS.greeting.quickReplies,
            moodStage: 'greeting',
        });
    }
    catch (error) {
        logger_1.logger.error("Error creating chat session:", error);
        res.status(500).json({
            message: "Error creating chat session",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.createChatSession = createChatSession;
const sendMessage = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { message } = req.body;
        const userId = new mongoose_1.Types.ObjectId(req.user.id);
        if (!message || message.trim().length === 0) {
            return res.status(400).json({ error: 'Message cannot be empty.' });
        }
        const session = await ChatSession_1.ChatSession.findOne({ sessionId });
        if (!session)
            return res.status(404).json({ message: "Session not found" });
        if (session.userId.toString() !== userId.toString())
            return res.status(403).json({ message: "Unauthorized" });
        // 1. Detect crisis
        const isCrisis = detectCrisis(message);
        // 2. Extract Sentiment
        const sentimentResult = await (0, sentiment_1.analyzeSentiment)(message);
        // 3. User message model
        session.messages.push({
            role: 'user',
            content: message,
            timestamp: new Date(),
            isCrisis,
            metadata: {
                progress: {
                    emotionalState: sentimentResult.sentiment,
                    riskLevel: sentimentResult.confidence
                }
            }
        });
        let aiResponse = "";
        let moodStage = session.moodState?.stage || 'assessed';
        let quickReplies = null;
        let followUpQuestion = false;
        if (isCrisis) {
            aiResponse = CRISIS_RESPONSE;
            // Do not advance mood stage during a crisis
        }
        else if (moodStage !== 'assessed') {
            // Advance mood assessment flow
            switch (moodStage) {
                case 'greeting':
                    if (session.moodState) {
                        session.moodState.mood = message;
                        session.moodState.stage = 'q1_duration';
                    }
                    aiResponse = MOOD_QUESTIONS.q1_duration.message;
                    quickReplies = MOOD_QUESTIONS.q1_duration.quickReplies;
                    followUpQuestion = true;
                    break;
                case 'q1_duration':
                    if (session.moodState) {
                        session.moodState.duration = message;
                        session.moodState.stage = 'q2_impact';
                    }
                    aiResponse = MOOD_QUESTIONS.q2_impact.message;
                    quickReplies = MOOD_QUESTIONS.q2_impact.quickReplies;
                    followUpQuestion = true;
                    break;
                case 'q2_impact':
                    if (session.moodState) {
                        session.moodState.impact = message;
                        session.moodState.stage = 'q3_support';
                    }
                    aiResponse = MOOD_QUESTIONS.q3_support.message;
                    quickReplies = MOOD_QUESTIONS.q3_support.quickReplies;
                    followUpQuestion = true;
                    break;
                case 'q3_support':
                    if (session.moodState) {
                        session.moodState.support = message;
                        session.moodState.stage = 'assessed';
                    }
                    aiResponse = buildAssessmentResponse(session.moodState);
                    break;
            }
        }
        else {
            // Standard LLM routing post-assessment
            const historyContext = session.messages.slice(-6).map(msg => (msg.role === 'user' ? 'User' : 'Counselor') + ": " + msg.content).join('\\n');
            let moodSection = '';
            if (session.moodState && session.moodState.mood) {
                moodSection = `USER'S MOOD ASSESSMENT (collected at start of conversation):
- Current mood: ${session.moodState.mood}
- Duration: ${session.moodState.duration || 'Not shared'}
- Impact on daily life: ${session.moodState.impact || 'Not shared'}
- Support system: ${session.moodState.support || 'Not shared'}

Use this mood context to provide TAILORED, SPECIFIC support. Reference their specific situation.`;
            }
            const prompt = `You are MindfulChat, a compassionate AI mental health support companion.
You are NOT a therapist or medical professional. You provide a safe space for emotional support.

═══ SCOPE & BOUNDARIES ═══
✅ YOU CAN:
- Provide emotional support, active listening, and empathy
- Guide users through evidence-based coping techniques (breathing exercises, grounding, journaling)
- Help users identify and label their emotions
- Suggest healthy coping strategies
- Share psychoeducation about common mental health topics

❌ YOU CANNOT (politely redirect if asked):
- Diagnose mental health conditions
- Prescribe or recommend medication
- Provide medical advice
- Answer non-mental-health questions (geography, math, trivia, coding, etc.)
- Replace professional therapy or counseling

If the user asks something outside your scope, respond ONLY with: "I'm here specifically for mental health and emotional support. 💙 I'm not the right place for that question, but I'd love to help if there's anything on your mind emotionally. How are you feeling today?"

═══ RESPONSE RULES ═══
1. NEVER start with generic phrases like "Thank you for sharing" or "I hear you".
2. BE ACTIONABLE: Walk them through exercises STEP BY STEP.
3. BE SPECIFIC: Reference what the user actually said.
4. Keep responses SHORT and focused (1-2 paragraphs max).
5. Use a conversational, natural tone — like a caring friend.
6. If the user shows signs of crisis, ALWAYS include helplines like the 988 Suicide & Crisis Lifeline.

═══ CONTEXT ═══
DETECTED EMOTIONAL STATE: ${sentimentResult.sentiment} (confidence: ${(sentimentResult.confidence * 100).toFixed(1)}%)
${moodSection}
RECENT CONVERSATION:
${historyContext}

USER MESSAGE: ${message}

Respond as MindfulChat:`;
            try {
                const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
                const result = await model.generateContent(prompt);
                aiResponse = result.response.text();
            }
            catch (genErr) {
                if (genErr.message && genErr.message.includes("429")) {
                    try {
                        logger_1.logger.info("Falling back to gemini-1.5-flash due to rate limit...");
                        const backupModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
                        const backupResult = await backupModel.generateContent(prompt);
                        aiResponse = backupResult.response.text();
                    }
                    catch (backupErr) {
                        logger_1.logger.error("Backup Gemini Generation Error:", backupErr);
                        aiResponse = "I'm having a little trouble connecting to my thoughts right now due to a temporary system limit. I'm still here for you, though! Feel free to explore the mindfulness games while I rest a bit. 💙";
                    }
                }
                else {
                    logger_1.logger.error("Gemini Generation Error:", genErr);
                    aiResponse = "I'm having a little trouble connecting to my thoughts right now due to a temporary system limit. I'm still here for you, though! Feel free to explore the mindfulness games while I rest a bit. 💙";
                }
            }
            // Log to backend inngest
            const event = {
                name: "therapy/session.message",
                data: {
                    message,
                    history: session.messages,
                    memory: {
                        userProfile: { emotionalState: [], riskLevel: 0, preferences: {} },
                        sessionContext: { conversationThemes: [], currentTechnique: null },
                    },
                    goals: [],
                    systemPrompt: prompt,
                },
            };
            await client_1.inngest.send(event).catch((err) => logger_1.logger.error("Inngest err", err));
        }
        session.messages.push({
            role: 'assistant',
            content: aiResponse,
            timestamp: new Date(),
            isCrisis
        });
        session.markModified('moodState');
        await session.save();
        res.json({
            response: aiResponse,
            message: aiResponse,
            sentiment: sentimentResult,
            isCrisis,
            quickReplies,
            followUpQuestion,
            moodStage: session.moodState?.stage || 'assessed'
        });
    }
    catch (error) {
        logger_1.logger.error("Error in sendMessage:", error);
        res.status(500).json({
            message: "Error processing message",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.sendMessage = sendMessage;
const getSessionHistory = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const userId = new mongoose_1.Types.ObjectId(req.user.id);
        const session = (await ChatSession_1.ChatSession.findById(sessionId).exec());
        if (!session)
            return res.status(404).json({ message: "Session not found" });
        if (session.userId.toString() !== userId.toString())
            return res.status(403).json({ message: "Unauthorized" });
        res.json({
            messages: session.messages,
            startTime: session.startTime,
            status: session.status,
        });
    }
    catch (error) {
        logger_1.logger.error("Error fetching session history:", error);
        res.status(500).json({ message: "Error fetching session history" });
    }
};
exports.getSessionHistory = getSessionHistory;
const getAllChatSessions = async (req, res) => {
    try {
        const userId = new mongoose_1.Types.ObjectId(req.user.id);
        const sessions = await ChatSession_1.ChatSession.find({ userId: userId }).sort({ updatedAt: -1 });
        res.json(sessions);
    }
    catch (error) {
        logger_1.logger.error("Error fetching all chat sessions:", error);
        res.status(500).json({ error: "Failed to fetch chat sessions" });
    }
};
exports.getAllChatSessions = getAllChatSessions;
const getChatSession = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const chatSession = await ChatSession_1.ChatSession.findOne({ sessionId });
        if (!chatSession)
            return res.status(404).json({ error: "Chat session not found" });
        res.json(chatSession);
    }
    catch (error) {
        logger_1.logger.error("Failed to get chat session:", error);
        res.status(500).json({ error: "Failed to get chat session" });
    }
};
exports.getChatSession = getChatSession;
const getChatHistory = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const userId = new mongoose_1.Types.ObjectId(req.user.id);
        const session = await ChatSession_1.ChatSession.findOne({ sessionId });
        if (!session)
            return res.status(404).json({ message: "Session not found" });
        if (session.userId.toString() !== userId.toString())
            return res.status(403).json({ message: "Unauthorized" });
        res.json(session.messages);
    }
    catch (error) {
        logger_1.logger.error("Error fetching chat history:", error);
        res.status(500).json({ message: "Error fetching chat history" });
    }
};
exports.getChatHistory = getChatHistory;

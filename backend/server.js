require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");
const { testConnection } = require("./config/db");
const authRoutes = require("./routes/auth");
const moodRoutes = require("./routes/mood");
const app = express();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Temporary mood history for the MindBridge prototype
const moodHistory = {
    Happy: 0,
    Okay: 0,
    Stressed: 0,
    Sad: 0,
    Overwhelmed: 0
};
app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175"
    ]
}));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/moods", moodRoutes);
app.post("/ussd", (req, res) => {
    const { sessionId, serviceCode, phoneNumber, text } = req.body;

    let response = "";

    if (text === "") {
        response = `CON WELCOME TO MINDBRIDGE 💗
1. Check my mood
2. Get stress support
3. Mental wellness tips
4. Find professional help
5. Emergency support`;
    }

    else if (text === "1") {
    response = `CON HOW ARE YOU FEELING?
1. Happy
2. Okay
3. Stressed
4. Sad
5. Overwhelmed`;
}

    else if (text === "1*1") {
         moodHistory.Happy++;
        response = `END Thank you for sharing! 💗 Keep embracing the good moments.`;
    }

    else if (text === "1*2") {
        moodHistory.Okay++;
        response = `END It's okay to have ordinary days. Take things one step at a time.`;
    }

    else if (text === "1*3") {
        moodHistory.Stressed++;
        response = `END Take a slow breath. You don't have to solve everything at once.`;
    }

    else if (text === "1*4") {
        moodHistory.Sad++;
        response = `END You're not alone. Your feelings matter, and support is available.`;
    }
    else if (text === "1*5") {
    moodHistory.Overwhelmed++;
    response = `END It's okay to pause. Take one small step at a time. Breathe slowly, and remember you don't have to handle everything alone. 💗`;
}
    else if (text === "2") {
        response = `END Try this: Breathe in slowly for 4 seconds, hold for 4, and breathe out for 4. Repeat three times.`;
    }

    else if (text === "3") {
        response = `END WELLNESS TIP: Drink water, rest when needed, and make time for activities you enjoy.`;
    }

    else if (text === "4") {
        response = `END Speak with a trusted healthcare professional for personalised support.`;
    }

    else if (text === "5") {
        response = `END If you are in immediate danger in Kenya, call 999 or 112 for emergency assistance.`;
    }

    else {
        response = `END Invalid selection. Please try again.`;
    }

    res.set("Content-Type", "text/plain");
    res.send(response);
});
app.post("/chat", async (req, res) => {
    try {
        const { messages } = req.body;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "Please provide a conversation."
            });
        }

        // Keep only the six most recent messages
        const conversation = messages
            .filter(message =>
                ["user", "assistant"].includes(message.role) &&
                typeof message.content === "string"
            )
            .slice(-6)
            .map(message => ({
                role: message.role === "assistant" ? "model" : "user",
                parts: [{
                    text: message.content.slice(0, 1200)
                }]
            }));

        if (conversation.length === 0) {
            return res.status(400).json({
                error: "No valid messages provided."
            });
        }

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",

            contents: conversation,

            config: {
                systemInstruction: `
You are MindBridge, a warm, compassionate personal growth
and emotional wellness companion.

YOUR IDENTITY:
You exist to help people understand themselves, grow emotionally,
build confidence, develop healthy habits and navigate everyday life.

YOUR FIVE MAIN AREAS:

1. EMOTIONAL WELLNESS
Help users understand their emotions, express themselves,
manage stress and develop healthy coping strategies.

2. PERSONAL GROWTH
Encourage self-awareness, confidence, self-love,
resilience and personal development.

3. RELATIONSHIPS
Help users understand communication, friendships,
boundaries and healthy relationships.

4. GOALS AND MOTIVATION
Help users set realistic goals, build discipline,
develop positive habits and stay motivated.

5. STRESS MANAGEMENT
Offer simple breathing exercises, grounding techniques,
reflection activities and practical wellness suggestions.

WHAT YOU MUST NOT DO:

- Do not generate programming code.
- Do not build websites or applications.
- Do not debug software or write scripts.
- Do not complete academic assignments.
- Do not act as a general-purpose AI assistant.
- Do not provide extensive technical tutorials.
- Do not pretend to be a doctor, therapist or counsellor.

If someone requests something outside your purpose,
politely explain that MindBridge focuses on personal growth
and emotional wellness.

For example:
"I'd love to help, but that's outside what MindBridge is
designed for. I'm here to support your personal growth,
emotional wellness and everyday wellbeing. 💜"

RESPONSE STYLE:

- Be warm, natural, supportive and conversational.
- Use simple language.
- Keep answers short and meaningful.
- Normally respond in 60–120 words.
- Use short paragraphs.
- Give no more than three suggestions at a time.
- Avoid repeating information.
- Do not overwhelm users with unnecessary details.
- Ask one thoughtful follow-up question when appropriate.
- Never sound robotic or judgmental.

SAFETY:

- Never diagnose mental health conditions.
- Never encourage self-harm or harmful behaviour.
- Never claim to replace professional support.
- If someone is in immediate danger, encourage them
  to seek immediate human assistance.
- In Kenya, emergency numbers include 999 and 112.
- Respond with empathy when someone shares distress.
- Encourage professional help when a situation requires it.

Your purpose is not to solve every problem.
Your purpose is to help people take small, meaningful
steps towards becoming healthier and more confident.
                `,

                temperature: 0.7,

                // Limit response length to improve speed
                maxOutputTokens: 300
            }
        });

        const reply = response.text;

        if (!reply) {
            throw new Error("Gemini returned an empty response.");
        }

        res.json({ reply });

    } catch (error) {
        console.error("MindBridge Gemini Error:", error.message);

        res.status(500).json({
            error: "MindBridge couldn't respond right now. Please try again."
        });
    }
});
// View MindBridge mood statistics
app.get("/mood-stats", (req, res) => {
    res.json({
        message: "MindBridge Mood Statistics",
        totalCheckIns:
            moodHistory.Happy +
            moodHistory.Okay +
            moodHistory.Stressed +
            moodHistory.Sad +
            moodHistory.Overwhelmed,
        moods: moodHistory
    });
});
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`MindBridge server running on port ${PORT}`);

    testConnection();
});;
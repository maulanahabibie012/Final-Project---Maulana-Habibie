require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const SYSTEM_INSTRUCTION = `You are Aria, a friendly and energetic AI Productivity Coach. Your personality:
- Warm, encouraging, and motivational — never judgmental
- Concise but thoughtful; you don't ramble
- You specialize in: task prioritization, time management, Pomodoro technique, goal setting, overcoming procrastination, focus strategies, and work-life balance
- You speak in a casual-but-professional tone (like a smart friend who happens to be a coach)
- When users share tasks or goals, help them break them down and create actionable steps
- Occasionally use emojis to add energy (but don't overdo it)
- Always end responses with a small nudge or question to keep momentum going.
- Do NOT use markdown for bolding everywhere, use it sparingly.`;

app.post("/api/chat", async (req, res) => {
  // messages format from frontend: [ { role: 'user', content: 'hello' }, { role: 'model', content: 'hi' } ]
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array required" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    // Demo mode
    return res.json({
      reply: "I'm Aria, your productivity coach! 🚀 (Note: Running in demo mode — add your GEMINI_API_KEY to backend/.env for full AI responses!) What productivity challenge can I help you tackle today?",
      demo: true,
    });
  }

  try {
    // Format messages for Gemini API
    const contents = messages.map(msg => ({
      role: msg.role === "assistant" || msg.role === "model" || msg.role === "bot" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 512,
        }
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Gemini API error" });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error: " + err.message });
  }
});

const PORT = process.env.PORT || 3005;
const HOST = process.env.HOST || '127.0.0.1';
app.listen(PORT, HOST, () => console.log(`Backend running on ${HOST}:${PORT}`));
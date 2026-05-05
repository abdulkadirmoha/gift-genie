import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const { AI_KEY, AI_URL, AI_MODEL = "gpt-4.1-mini", PORT = 3000 } = process.env;
if (!AI_KEY) throw new Error("Missing AI_KEY in .env");

const openai = new OpenAI({
  apiKey: AI_KEY,
  baseURL: AI_URL,
});

const app = express();
app.use(express.json());
app.use(express.static("."));

app.post("/api/gift-ideas", async (req, res) => {
  try {
    const prompt = req.body?.prompt?.trim();
    const systemPrompt = req.body?.systemPrompt?.trim();
    if (!prompt) return res.status(400).json({ error: "Missing prompt" });

    const input = [];
    if (systemPrompt) input.push({ role: "system", content: systemPrompt });
    input.push({ role: "user", content: prompt });

    const r = await openai.responses.create({
      model: AI_MODEL,
      input,
    });

    res.json({ text: r.output_text || "" });
  } catch {
    res.status(500).json({ error: "AI request failed" });
  }
});

app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});

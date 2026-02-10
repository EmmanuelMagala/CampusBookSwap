
import { chatbotService } from "../config/aiService.js";

export const chatWithBot = async (req, res) => {
  try {
    console.log("Incoming body:", req.body); // Debug log

    // ✅ Safe extraction
    const message = req?.body?.message;
    const userId = req?.user?.id || null;

    if (!message) {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    const reply = await chatbotService(message, userId);

    return res.json({ reply });

  } catch (err) {
    console.error("Chatbot error:", err);
    return res.status(500).json({ error: "Chatbot failed" });
  }
};





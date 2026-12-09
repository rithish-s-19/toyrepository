import getGeminiClient from "../config/gemini.js";
import sanitizeOutput from "../utils/sanitizeOutput.js";

async function generateAssistantResponse(ai, contents) {
  try {
    return await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents
    });
  } catch (error) {
    if (error.status !== 503) {
      throw error;
    }

    console.warn("Primary Gemini model unavailable; retrying with fallback model.");
    return ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents
    });
  }
}

async function askAssistant(req, res, next) {
  try {
    const { message } = req.body;
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "A non-empty message is required."
      });
    }
    if (message.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Messages must be 2,000 characters or fewer."
      });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "The assistant is not configured. Set GEMINI_API_KEY on the backend."
      });
    }

    const ai = getGeminiClient();
    let response;
    try {
      const contents = `You are ToyJoy's helpful toy shopping assistant. Answer clearly and concisely. If asked about current inventory, explain that you cannot see live stock. Customer question: ${message.trim()}`;
      response = await generateAssistantResponse(ai, contents);
    } catch (error) {
      const status = Number(error.status);
      console.error(
        `Gemini request failed${Number.isInteger(status) ? ` (HTTP ${status})` : ""}.`
      );
      let message = "Gemini is temporarily unavailable. Please try again.";
      if (status === 400) {
        message = "Gemini rejected the request. Check the configured model and request.";
      } else if (status === 401 || status === 403) {
        message = "Gemini rejected the API key. Check GEMINI_API_KEY and its API access.";
      } else if (status === 404) {
        message = "The configured Gemini model is unavailable. Check the model configuration.";
      } else if (status === 429) {
        message = "Gemini quota or rate limit reached. Please try again later.";
      }
      const responseStatus = status === 429 || status === 503 ? status : 502;
      return res.status(responseStatus).json({
        success: false,
        message
      });
    }

    const answer = sanitizeOutput(response.text || "");
    if (!answer) {
      return res.status(502).json({
        success: false,
        message: "Gemini returned an empty response. Please try again."
      });
    }

    res.json({ success: true, data: { answer } });
  } catch (error) {
    next(error);
  }
}

export { askAssistant };

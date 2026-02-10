import pool from "../config/db.js";
import {
  searchBooksService,
  getTotalBookCount,
  getCategoryStats,
} from "../services/bookSearchService.js";
import { getGeminiResponse } from "./geminiService.js";

export const chatbotService = async (message, userId = null) => {
  const text = message.trim();
  if (!text) return "Please say something!";

  try {
    let filters = {};
    let sortBy = "default";
    let lowerText = text.toLowerCase();

    // 1. DETECT "COUNT" QUESTIONS
    const isCountQuery = /\b(how many|count|total|number of)\b/i.test(
      lowerText
    );

    // 2. GREETING LOGIC
    const greetings = ["hello", "hi", "hey", "greetings"];
    if (
      greetings.some((g) => lowerText === g || lowerText.startsWith(g + " ")) &&
      !isCountQuery
    ) {
      return "Hello! 👋 Welcome to Campus BookSwap. I can help you find books by year, author, or price. What are you looking for?";
    }

    // 3. SORT PREFERENCE
    const recentRegex = /\b(newest|latest|recent|recently|new)\b/i;
    if (recentRegex.test(lowerText)) {
      sortBy = "newest";
      lowerText = lowerText.replace(recentRegex, " ");
    }

    // 4. PRICE FILTERS
    const minPriceRegex = /(?:above|over|more than|>=|at least)\s*\$?\s*(\d+)/i;
    const maxPriceRegex = /(?:under|below|less than|<=|at most)\s*\$?\s*(\d+)/i;

    const minMatch = lowerText.match(minPriceRegex);
    if (minMatch) {
      filters.minPrice = parseFloat(minMatch[1]);
      lowerText = lowerText.replace(minMatch[0], " ");
    }

    const maxMatch = lowerText.match(maxPriceRegex);
    if (maxMatch) {
      filters.maxPrice = parseFloat(maxMatch[1]);
      lowerText = lowerText.replace(maxMatch[0], " ");
    }

    // 5. YEAR FILTERS (Improved to handle specific year search)
    const beforeYearRegex = /\b(?:before|pre|older than|<)\s*(\d{4})\b/i;
    const afterYearRegex = /\b(?:after|post|newer than|since|>)\s*(\d{4})\b/i;
    const exactYearRegex = /\b(?:in|from|year|of)\s*(\d{4})\b/i;

    const beforeMatch = lowerText.match(beforeYearRegex);
    if (beforeMatch) {
      filters.maxYear = parseInt(beforeMatch[1]);
      lowerText = lowerText.replace(beforeMatch[0], " ");
    }

    const afterMatch = lowerText.match(afterYearRegex);
    if (afterMatch) {
      filters.minYear = parseInt(afterMatch[1]);
      lowerText = lowerText.replace(afterMatch[0], " ");
    }

    // Catch specific year (e.g., "Books from 2026")
    const yearMatch = lowerText.match(exactYearRegex);
    if (yearMatch && !filters.maxYear && !filters.minYear) {
      filters.year = parseInt(yearMatch[1]);
      lowerText = lowerText.replace(yearMatch[0], " ");
    }

    // 6. CATEGORY EXTRACTION
    const categoryMap = {
      mathematics: "Mathematics",
      math: "Mathematics",
      chemistry: "Chemistry",
      physics: "Physics",
      philosophy: "Philosophy",
      history: "History",
      science: "Science",
      "computer science": "Computer Science",
      "self-help": "Self-help",
      business: "business",
    };

    for (const key in categoryMap) {
      if (new RegExp(`\\b${key}\\b`, "i").test(lowerText)) {
        filters.category = categoryMap[key];
        lowerText = lowerText.replace(new RegExp(`\\b${key}\\b`, "gi"), " ");
        break;
      }
    }

    // 7. CLEAN KEYWORD (Case-Insensitive Fix)
    // Includes "by" and "year" stop words to keep the keyword search focused
    const stopWordsRegex =
      /\b(how|many|count|total|number|of|what|books|book|do|we|have|list|show|me|available|any|can|you|find|search|for|published|written|by|in|from|year)\b/gi;

    let keyword = lowerText
      .replace(stopWordsRegex, " ")
      .replace(/[?!.,]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (keyword.length < 2) keyword = "";

    // 8. DATABASE DATA FETCHING
    let statsContext = "";
    if (isCountQuery) {
      const total = await getTotalBookCount();
      const categories = await getCategoryStats();
      statsContext = `System Stats: Total books: ${total}. Breakdown by category: ${categories
        .map((c) => `${c.category}: ${c.count}`)
        .join(", ")}.`;
    }

    const books = await searchBooksService(keyword, filters, sortBy);
    const bookContext = books.map(
      (b) =>
        `- "${b.title}" by ${b.author} ($${b.price}, ${b.publication_year})`
    );

    // 9. AI PROMPT
    const prompt = `
      You are the Campus BookSwap assistant.
      User Input: "${text}"
      ${statsContext}
      Found ${books.length} matching books in database:
      ${
        bookContext.length
          ? bookContext.join("\n")
          : "No specific matches found."
      }
      Instructions:
      - If they asked for books from a certain year, mention that you filtered for ${
        filters.year || "that period"
      }.
      - List the matches found. If no matches, suggest checking other categories.
      - Keep it helpful and concise.
    `;

    const reply = await getGeminiResponse(text, [prompt]);

    await pool.query(
      `INSERT INTO chatbot_logs (user_id, user_message, bot_reply) VALUES ($1, $2, $3)`,
      [userId, text, reply]
    );

    return reply;
  } catch (err) {
    console.error("Chatbot Error:", err);
    return "I'm having trouble connecting to the library database.";
  }
};

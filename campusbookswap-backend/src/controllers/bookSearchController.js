import { searchBooksService } from "../services/bookSearchService.js";
import { logger } from "../utils/logger.js";

export const searchBooks = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const books = await searchBooksService(q);
    res.json(books);
  } catch (err) {
    logger.error("Search failed", err);
    res.status(500).json({ message: "Search failed" });
  }
};

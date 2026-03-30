import pool from "../config/db.js";
import { logger } from "../utils/logger.js";

// Helper to get total available books
export const getTotalBookCount = async () => {
  const result = await pool.query(
    "SELECT COUNT(*) FROM books WHERE is_available = true"
  );
  return parseInt(result.rows[0].count);
};

// Helper to get counts per category
export const getCategoryStats = async () => {
  const result = await pool.query(`
    SELECT category, COUNT(*) as count 
    FROM books 
    WHERE is_available = true 
    GROUP BY category
  `);
  return result.rows;
};

export const searchBooksService = async (
  keyword = "",
  filters = {},
  sortBy = "default"
) => {
  try {
    const values = [];
    const whereClauses = ["is_available = true"];

    // Category Filter
    if (filters.category) {
      values.push(filters.category);
      whereClauses.push(`category = $${values.length}`);
    }

    // Price Filters
    if (filters.minPrice) {
      values.push(filters.minPrice);
      whereClauses.push(`price >= $${values.length}`);
    }
    if (filters.maxPrice) {
      values.push(filters.maxPrice);
      whereClauses.push(`price <= $${values.length}`);
    }

    // YEAR FILTERS
    // Exact Year Match
    if (filters.year) {
      values.push(filters.year);
      whereClauses.push(`publication_year = $${values.length}`);
    }
    // Range: Before Year
    if (filters.maxYear) {
      values.push(filters.maxYear);
      whereClauses.push(`publication_year < $${values.length}`);
    }
    // Range: After Year
    if (filters.minYear) {
      values.push(filters.minYear);
      whereClauses.push(`publication_year > $${values.length}`);
    }

    // Case-Insensitive Keyword Search (Author, Title, Description)
    if (keyword && keyword.trim().length > 0) {
      values.push(`%${keyword.toLowerCase()}%`);
      whereClauses.push(`(
        LOWER(title) LIKE $${values.length} OR 
        LOWER(description) LIKE $${values.length} OR 
        LOWER(author) LIKE $${values.length}
      )`);
    }

    const whereSQL = `WHERE ${whereClauses.join(" AND ")}`;

    let orderBySQL = "ORDER BY created_at DESC";
    if (sortBy === "newest") {
      orderBySQL = "ORDER BY publication_year DESC NULLS LAST";
    } else if (sortBy === "oldest") {
      orderBySQL = "ORDER BY publication_year ASC NULLS LAST";
    }

    const result = await pool.query(
      `SELECT title, author, price, category, publication_year, description
       FROM books 
       ${whereSQL} 
       ${orderBySQL} 
       LIMIT 10`,
      values
    );

    return result.rows;
  } catch (err) {
    logger.error("Search service error", err);
    return [];
  }
};

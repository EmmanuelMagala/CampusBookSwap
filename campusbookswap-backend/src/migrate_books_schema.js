import pool from "./config/db.js";
import { logger } from "./utils/logger.js";

async function migrateBooksSchema() {
  try {
    await pool.query(`
      ALTER TABLE books
      ADD COLUMN IF NOT EXISTS publication_year INT,
      ADD COLUMN IF NOT EXISTS image_url TEXT,
      ADD COLUMN IF NOT EXISTS cloudinary_public_id VARCHAR(255)
    `);

    logger.info("Added missing book image columns");
  } catch (error) {
    logger.error("Error updating books schema", error);
  } finally {
    await pool.end();
  }
}

migrateBooksSchema();

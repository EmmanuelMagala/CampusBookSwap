import pool from "./config/db.js";
import { logger } from "./utils/logger.js";

async function dropChatbotLogsTable() {
  try {
    await pool.query("DROP TABLE IF EXISTS public.chatbot_logs");
    logger.info("Dropped chatbot_logs table if it existed");
  } catch (error) {
    logger.error("Error dropping chatbot_logs table", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

dropChatbotLogsTable();

// src/config/db.js
import pg from "pg";
import dotenv from "dotenv";
import { logger } from "../utils/logger.js";

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

pool
  .connect()
  .then(() => logger.info("Connected to PostgreSQL"))
  .catch((err) => logger.error("Database connection error", err));

export default pool;

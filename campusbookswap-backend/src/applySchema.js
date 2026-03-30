import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import dotenv from "dotenv";
import pg from "pg";
import { logger } from "./utils/logger.js";

dotenv.config();

const { Client } = pg;

async function applySchema() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const schemaPath = path.resolve(__dirname, "../schema.sql");
  const schemaSql = await readFile(schemaPath, "utf8");

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    await client.query(schemaSql);
    logger.info("Supabase schema applied successfully");
  } catch (error) {
    logger.error("Failed to apply Supabase schema", error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

applySchema();

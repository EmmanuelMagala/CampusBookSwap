import pool from "./config/db.js";

async function testDB() {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log("Database time:", result.rows[0]);
  } catch (err) {
    console.error("Error running test query:", err);
  } finally {
    pool.end();
  }
}

testDB();

import pool from './config/db.js';

async function checkSchema() {
  try {
    const res = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'messages'
    `);
    console.log('Messages table columns:', res.rows.map(r => r.column_name));
    pool.end();
  } catch(e) {
    console.error('Error:', e.message);
    pool.end();
  }
}

checkSchema();



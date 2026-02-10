import pool from './config/db.js';

async function addColumn() {
  try {
    await pool.query('ALTER TABLE messages ADD COLUMN IF NOT EXISTS group_id INT REFERENCES groups(id) ON DELETE CASCADE');
    console.log('✅ Added group_id column to messages table');
    pool.end();
  } catch(e) {
    console.error('❌ Error:', e.message);
    pool.end();
  }
}

addColumn();

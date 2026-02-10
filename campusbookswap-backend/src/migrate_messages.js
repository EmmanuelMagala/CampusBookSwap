import pool from './config/db.js';

async function migrate() {
  try {
    console.log('Adding group_id column to messages table...');
    await pool.query('ALTER TABLE messages ADD COLUMN group_id INT REFERENCES groups(id) ON DELETE CASCADE');
    console.log('✅ Added group_id to messages table');
  } catch(e) {
    if (e.code === '42701') {
        console.log('⚠️ Column group_id already exists');
    } else {
        console.error('❌ Error:', e.message);
    }
  } finally {
    pool.end();
  }
}

migrate();

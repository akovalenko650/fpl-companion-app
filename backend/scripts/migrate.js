const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function runMigrations() {
  try {
    console.log('Running database migrations...');
    
    // Add any new migrations here
    // Example: Add new columns, tables, indexes, etc.
    
    console.log('✅ Migrations completed successfully!');
    
  } catch (error) {
    console.error('❌ Error running migrations:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  runMigrations().catch(console.error);
}

module.exports = { runMigrations };

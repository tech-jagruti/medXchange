const mysql = require('./backend/node_modules/mysql2/promise');
const path = require('path');
require('./backend/node_modules/dotenv').config({ path: path.join(__dirname, 'backend', '.env') });

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  multipleStatements: true
});

async function checkSchema() {
  try {
    const tables = ['users', 'distributor_profiles', 'buyer_profiles', 'medicines', 'buyer_orders', 'buyer_order_items', 'pending_distributors'];
    for (const table of tables) {
      console.log(`\n--- Schema for ${table} ---`);
      const [cols] = await pool.query(`DESCRIBE ${table}`);
      cols.forEach(c => console.log(`${c.Field}: ${c.Type} ${c.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${c.Default ? 'DEFAULT ' + c.Default : ''}`));
    }
    process.exit(0);
  } catch (e) {
    console.error('Check failed:', e.message);
    process.exit(1);
  }
}

checkSchema();

const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'backend', '.env') });

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function test() {
  try {
    console.log('--- Database Check ---');
    const [ordersCount] = await pool.query('SELECT count(*) as count FROM buyer_orders');
    console.log('Total Orders in DB:', ordersCount[0].count);

    const [dists] = await pool.query('SELECT id, company_name FROM distributor_profiles LIMIT 5');
    console.log('Distributors found:', dists.length);
    
    for (const d of dists) {
      const [o] = await pool.query(`
        SELECT count(*) as count 
        FROM buyer_orders 
        WHERE distributor_id = ?`, [d.id]);
      console.log(`Orders for ${d.company_name} (ID: ${d.id}): ${o[0].count}`);
      
      if (o[0].count > 0) {
          const [details] = await pool.query(`
              SELECT o.order_number, o.status, o.total_amount, bp.shop_name
              FROM buyer_orders o
              JOIN buyer_profiles bp ON o.buyer_id = bp.id
              WHERE o.distributor_id = ?
              LIMIT 1
          `, [d.id]);
          console.log(`Sample Order: ${JSON.stringify(details[0])}`);
      }
    }
    process.exit(0);
  } catch (e) {
    console.error('Test failed:', e.message);
    process.exit(1);
  }
}

test();

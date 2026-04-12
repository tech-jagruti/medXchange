const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  multipleStatements: true
});

async function migrate() {
  try {
    console.log('--- Starting Migration ---');

    // 1. medicines table: Add image VARCHAR(255)
    console.log('Updating medicines table...');
    const [medCols] = await pool.query('SHOW COLUMNS FROM medicines LIKE "image"');
    if (medCols.length === 0) {
      await pool.query('ALTER TABLE medicines ADD COLUMN image VARCHAR(255)');
      console.log('Added image column to medicines.');
    } else {
      console.log('image column already exists in medicines.');
    }

    // 2. distributor_profiles table: Ensure verification_status
    console.log('Updating distributor_profiles table...');
    const [distCols] = await pool.query('SHOW COLUMNS FROM distributor_profiles LIKE "verification_status"');
    if (distCols.length === 0) {
      await pool.query("ALTER TABLE distributor_profiles ADD COLUMN verification_status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending'");
      console.log('Added verification_status column to distributor_profiles.');
    } else {
      console.log('verification_status column already exists in distributor_profiles.');
    }

    // 3. pending_distributors table
    console.log('Creating pending_distributors table...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pending_distributors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(20),
        license_details TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Created/Verified pending_distributors table.');

    // 4. CASCADE DELETEs
    console.log('Setting up CASCADE DELETEs...');
    
    // buyer_order_items -> buyer_orders
    try {
        const [constraints] = await pool.query(`
            SELECT CONSTRAINT_NAME 
            FROM information_schema.KEY_COLUMN_USAGE 
            WHERE TABLE_NAME = 'buyer_order_items' 
            AND COLUMN_NAME = 'order_id' 
            AND REFERENCED_TABLE_NAME = 'buyer_orders'
        `);
        if (constraints.length > 0) {
            await pool.query(`ALTER TABLE buyer_order_items DROP FOREIGN KEY ${constraints[0].CONSTRAINT_NAME}`);
        }
        await pool.query(`
            ALTER TABLE buyer_order_items 
            ADD CONSTRAINT fk_order_items_order 
            FOREIGN KEY (order_id) REFERENCES buyer_orders(id) 
            ON DELETE CASCADE
        `);
        console.log('Updated CASCADE DELETE for buyer_order_items.');
    } catch (e) {
        console.warn('buyer_order_items FK update:', e.message);
    }

    // medicines -> distributor_profiles
    try {
        const [constraints2] = await pool.query(`
            SELECT CONSTRAINT_NAME 
            FROM information_schema.KEY_COLUMN_USAGE 
            WHERE TABLE_NAME = 'medicines' 
            AND COLUMN_NAME = 'distributor_id' 
            AND REFERENCED_TABLE_NAME = 'distributor_profiles'
        `);
        if (constraints2.length > 0) {
            await pool.query(`ALTER TABLE medicines DROP FOREIGN KEY ${constraints2[0].CONSTRAINT_NAME}`);
        }
        await pool.query(`
            ALTER TABLE medicines 
            ADD CONSTRAINT fk_medicines_distributor 
            FOREIGN KEY (distributor_id) REFERENCES distributor_profiles(id) 
            ON DELETE CASCADE
        `);
        console.log('Updated CASCADE DELETE for medicines.');
    } catch (e) {
        console.warn('medicines FK update:', e.message);
    }

    console.log('--- Migration Completed Successfully ---');
    process.exit(0);
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exit(1);
  }
}

migrate();

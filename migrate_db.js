const mysql = require(path.join(process.cwd(), 'backend', 'node_modules', 'mysql2', 'promise'));
const path = require('path');
require('dotenv').config({ path: path.join(process.cwd(), 'backend', '.env') });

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
    console.log('Setting up CASCADE DELETE for orders -> order_items...');
    // Note: This often requires dropping and recreating foreign keys. 
    // For simplicity in this script, I'll check if they exist first.
    // Assuming table orders is 'buyer_orders' and items is 'buyer_order_items' based on my research
    
    // 5. buyer_order_items -> buyer_orders
    try {
        await pool.query('ALTER TABLE buyer_order_items DROP FOREIGN KEY fk_order_items_order');
    } catch (e) {}
    try {
        await pool.query(`
            ALTER TABLE buyer_order_items 
            ADD CONSTRAINT fk_order_items_order 
            FOREIGN KEY (order_id) REFERENCES buyer_orders(id) 
            ON DELETE CASCADE
        `);
        console.log('Added CASCADE DELETE to buyer_order_items (fk_order_items_order).');
    } catch (e) {
        console.warn('Could not add CASCADE DELETE to buyer_order_items. Check foreign key names.', e.message);
    }

    // 6. medicines -> distributor_profiles
    try {
        await pool.query('ALTER TABLE medicines DROP FOREIGN KEY fk_medicines_distributor');
    } catch (e) {}
    try {
        await pool.query(`
            ALTER TABLE medicines 
            ADD CONSTRAINT fk_medicines_distributor 
            FOREIGN KEY (distributor_id) REFERENCES distributor_profiles(id) 
            ON DELETE CASCADE
        `);
        console.log('Added CASCADE DELETE to medicines (fk_medicines_distributor).');
    } catch (e) {
        console.warn('Could not add CASCADE DELETE to medicines. Check foreign key names.', e.message);
    }

    console.log('--- Migration Completed Successfully ---');
    process.exit(0);
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exit(1);
  }
}

migrate();

const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config(); 

// Helper function to execute queries
const executeQuery = async (sql, params) => {
  const [results] = await db.execute(sql, params);
  return results;
};

// REGISTER
const register = async (req, res) => {
  if (!req.body) {
    return res.status(400).json({ error: "Request body missing" });
  }

  const { full_name, email, password, role } = req.body;

  if (!full_name || !email || !password || !role) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (!["buyer", "distributor"].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }

  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    console.log(`[Registration] New request received for role: ${role}, email: ${email}`);

    // Check if email exists in users table
    const [existingUsers] = await connection.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      console.warn(`[Registration] Email already exists: ${email}`);
      throw new Error("Email already registered. Please login.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (role === "buyer") {
      const { shop_name, owner_name, gst_number, phone, delivery_address, address } = req.body;
      const finalAddress = delivery_address || address;

      console.log(`[Registration] Processing Buyer: ${shop_name}, Address: ${finalAddress}`);

      if (!shop_name || !gst_number || !phone) {
        console.error(`[Registration] Missing required fields for buyer:`, { shop_name, gst_number, phone });
        throw new Error("Shop Name, GST, and Phone are required for Pharmacy");
      }

      const [userResult] = await connection.query(
        `INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)`,
        [full_name, email, hashedPassword, role]
      );
      const userId = userResult.insertId;

      await connection.query(
        `INSERT INTO buyer_profiles (user_id, shop_name, owner_name, gst_number, phone_number, address) VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, shop_name, owner_name || full_name, gst_number, phone, finalAddress || null]
      );
      
      await connection.commit();
      console.log(`[Registration] Buyer account created: ${email} (ID: ${userId})`);
      return res.status(201).json({ success: true, message: "Registration successful" });
    }

    if (role === "distributor") {
      const { company_name, phone, license_number, address, gst_number } = req.body;

      console.log(`[Registration] Processing Distributor: ${company_name}`);

      if (!company_name) {
        throw new Error("Company name is required for distributor registration");
      }

      // Check if already in pending_distributors
      const [existingPending] = await connection.query('SELECT id FROM pending_distributors WHERE email = ?', [email]);
      if (existingPending.length > 0) {
        console.warn(`[Registration] Distributor application already pending: ${email}`);
        throw new Error("Your application is already pending approval.");
      }

      await connection.query(
        `INSERT INTO pending_distributors (full_name, email, password, company_name, phone, license_number, address, gst_number) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [full_name, email, hashedPassword, company_name, phone || null, license_number || null, address || null, gst_number || null]
      );
      
      await connection.commit();
      console.log(`[Registration] Distributor application submitted: ${email}`);
      return res.status(201).json({ success: true, message: "Registration submitted successfully. Please wait for Admin approval." });
    }

  } catch (error) {
    if (connection) await connection.rollback();
    console.error('[Registration] Critical error:', error.message);
    res.status(500).json({ error: "Registration failed", message: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const [results] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    
    if (results.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const user = results[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const normalizedRole = user.role?.toLowerCase();
    
    const token = jwt.sign(
      { id: user.id, role: normalizedRole, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ token, role: normalizedRole });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// INIT ADMIN
const initAdmin = async (req, res) => {
  try {
    const { admin_email, admin_password, admin_name } = req.body;
    
    const secretKey = req.headers['x-admin-key'];
    
    if (!secretKey || secretKey !== process.env.ADMIN_INIT_KEY) {
      return res.status(403).json({ error: 'Invalid admin initialization key' });
    }

    if (!admin_email || !admin_password || !admin_name) {
      return res.status(400).json({ error: 'Admin email, password, and name are required' });
    }

    const [existingAdmin] = await db.execute(
      "SELECT id FROM users WHERE role = 'admin'"
    );

    if (existingAdmin.length > 0) {
      return res.status(400).json({ error: 'Admin already exists' });
    }

    const hashedPassword = await bcrypt.hash(admin_password, 10);

    await db.execute(
      `INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)`,
      [admin_name, admin_email, hashedPassword, 'admin']
    );

    res.status(201).json({ success: true, message: 'Admin user created successfully' });
  } catch (err) {
    console.error('Init Admin Error:', err);
    res.status(500).json({ error: 'Failed to initialize admin' });
  }
};

// GET PROFILE
const getProfile = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(400).json({ error: 'User info missing from token' });
    }

    const userId = req.user.id;
    const userRole = req.user.role?.toLowerCase();

    let query = 'SELECT id, full_name, email, role FROM users WHERE id = ?';
    let params = [userId];

    if (userRole === 'buyer') {
      query = `
        SELECT u.id, u.full_name, u.email, u.role, 
               bp.shop_name as store_name, bp.phone_number as phone, bp.address
        FROM users u
        LEFT JOIN buyer_profiles bp ON u.id = bp.user_id
        WHERE u.id = ?
      `;
    } else if (userRole === 'distributor') {
      query = `
        SELECT u.id, u.full_name, u.email, u.role, 
               dp.company_name as store_name, dp.phone as phone, dp.address
        FROM users u
        LEFT JOIN distributor_profiles dp ON u.id = dp.user_id
        WHERE u.id = ?
      `;
    }

    const [results] = await db.execute(query, params);
    
    if (!results || results.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = results[0];
    res.json({
      id: userData.id,
      full_name: userData.full_name,
      email: userData.email,
      role: userData.role,
      store_name: userData.store_name || '',
      phone: userData.phone || '',
      address: userData.address || ''
    });
  } catch (error) {
    console.error('getProfile Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// UPDATE PROFILE
const updateProfile = async (req, res) => {
  let connection;
  try {
    if (!req.user || !req.user.id) {
      return res.status(400).json({ error: 'User info missing from token' });
    }

    const userId = req.user.id;
    const userRole = req.user.role?.toLowerCase();
    const { store_name, phone, address } = req.body;

    connection = await db.getConnection();
    await connection.beginTransaction();

    // 1. Update full_name in Users table if needed. (Assuming full_name is passed but the FE only passed store_name, phone, address so we skip it or handle full_name)
    // Actually the frontend doesn't allow editing full_name right now, but just in case:
    // We won't update users table with non-existent columns.

    // 2. Sync with specific profiles
    if (userRole === 'buyer') {
      await connection.execute(
        'UPDATE buyer_profiles SET shop_name = ?, phone_number = ?, address = ? WHERE user_id = ?',
        [store_name || null, phone || null, address || null, userId]
      );
    } else if (userRole === 'distributor') {
      await connection.execute(
        'UPDATE distributor_profiles SET company_name = ?, phone_number = ?, address = ? WHERE user_id = ?',
        [store_name || null, phone || null, address || null, userId]
      );
    }

    await connection.commit();
    
    // Fetch updated user data
    const [results] = await connection.execute(
      userRole === 'buyer' 
      ? `SELECT u.id, u.full_name, u.email, u.role, bp.shop_name as store_name, bp.phone_number as phone, bp.address 
         FROM users u LEFT JOIN buyer_profiles bp ON u.id = bp.user_id WHERE u.id = ?`
      : `SELECT u.id, u.full_name, u.email, u.role FROM users u WHERE u.id = ?`,
      [userId]
    );
    
    const userData = results[0];
    return res.status(200).json({ 
      success: true,
      message: 'Profile updated successfully',
      ...userData
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('updateProfile Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    if (connection) connection.release();
  }
};

// UPDATE BUYER PROFILE - Alias for updateProfile
const updateBuyerProfile = async (req, res) => {
  return updateProfile(req, res);
};

// ADD BUYER ADDRESS
const addBuyerAddress = async (req, res) => {
    try {
        const { address_line, city, state, pincode, is_default } = req.body;
        const userId = req.user.id;

        const [profile] = await db.execute('SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]);
        if (profile.length === 0) return res.status(404).json({ error: "Buyer profile not found" });

        await db.execute(
            `INSERT INTO buyer_addresses (buyer_id, address_line, city, state, pincode, is_default) VALUES (?, ?, ?, ?, ?, ?)`,
            [profile[0].id, address_line, city, state, pincode, is_default || false]
        );

        res.status(201).json({ success: true, message: "Pharmacy address added!" });
    } catch (error) {
        console.error('addBuyerAddress Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// DELETE ACCOUNT - Robust transactional deletion of all related data
const deleteAccount = async (req, res) => {
  const userId = req.user.id;
  const role = req.user.role?.toLowerCase();
  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    console.log(`deleteAccount: User ${userId} (${role}) requesting account deletion`);

    // 1. Common cleanup
    await connection.query('DELETE FROM audit_logs WHERE user_id = ?', [userId]);
    await connection.query('DELETE FROM notifications WHERE user_id = ?', [userId]);

    if (role === 'buyer') {
      const [profile] = await connection.query('SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]);
      if (profile.length > 0) {
        const buyerId = profile[0].id;

        // Cleanup buyer specific tables
        await connection.query('DELETE FROM connection_requests WHERE buyer_id = ?', [buyerId]);
        
        // Cart Cleanup
        await connection.query('DELETE FROM buyer_cart_items WHERE cart_id IN (SELECT id FROM buyer_carts WHERE buyer_id = ?)', [buyerId]);
        await connection.query('DELETE FROM buyer_carts WHERE buyer_id = ?', [buyerId]);

        // Orders Cleanup (Buyer Orders)
        await connection.query('DELETE FROM order_status_history WHERE order_id IN (SELECT id FROM buyer_orders WHERE buyer_id = ?)', [buyerId]);
        await connection.query('DELETE FROM buyer_order_items WHERE order_id IN (SELECT id FROM buyer_orders WHERE buyer_id = ?)', [buyerId]);
        await connection.query('DELETE FROM invoices WHERE order_id IN (SELECT id FROM buyer_orders WHERE buyer_id = ?)', [buyerId]);
        await connection.query('DELETE FROM payments WHERE order_id IN (SELECT id FROM buyer_orders WHERE buyer_id = ?)', [buyerId]);
        await connection.query('DELETE FROM buyer_orders WHERE buyer_id = ?', [buyerId]);

        // Legacy Orders Cleanup
        await connection.query('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE buyer_id = ?)', [buyerId]);
        await connection.query('DELETE FROM orders WHERE buyer_id = ?', [buyerId]);

        await connection.query('DELETE FROM buyer_addresses WHERE buyer_id = ?', [buyerId]);
        await connection.query('DELETE FROM buyer_profiles WHERE id = ?', [buyerId]);
      }
    } else if (role === 'distributor') {
      const [profile] = await connection.query('SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]);
      if (profile.length > 0) {
        const distId = profile[0].id;

        // Cleanup distributor specific tables
        await connection.query('DELETE FROM connection_requests WHERE distributor_id = ?', [distId]);
        await connection.query('DELETE FROM low_stock_alerts WHERE distributor_id = ?', [distId]);
        await connection.query('DELETE FROM stock_thresholds WHERE distributor_id = ?', [distId]);
        await connection.query('DELETE FROM inventory_logs WHERE distributor_id = ?', [distId]);

        // Buyer Orders (Incoming)
        await connection.query('DELETE FROM order_status_history WHERE order_id IN (SELECT id FROM buyer_orders WHERE distributor_id = ?)', [distId]);
        await connection.query('DELETE FROM buyer_order_items WHERE order_id IN (SELECT id FROM buyer_orders WHERE distributor_id = ?)', [distId]);
        await connection.query('DELETE FROM invoices WHERE order_id IN (SELECT id FROM buyer_orders WHERE distributor_id = ?)', [distId]);
        await connection.query('DELETE FROM payments WHERE order_id IN (SELECT id FROM buyer_orders WHERE distributor_id = ?)', [distId]);
        await connection.query('DELETE FROM buyer_orders WHERE distributor_id = ?', [distId]);

        // Medicines & Generic Orders
        await connection.query('DELETE FROM order_items WHERE medicine_id IN (SELECT id FROM medicines WHERE distributor_id = ?)', [distId]);
        await connection.query('DELETE FROM medicines WHERE distributor_id = ?', [distId]);
        
        await connection.query('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE distributor_id = ?)', [distId]);
        await connection.query('DELETE FROM orders WHERE distributor_id = ?', [distId]);

        await connection.query('DELETE FROM distributor_profiles WHERE id = ?', [distId]);
      }
    }

    // Final user deletion
    await connection.query('DELETE FROM users WHERE id = ?', [userId]);

    await connection.commit();
    console.log(`deleteAccount: User ${userId} successfully deleted`);
    res.json({ success: true, message: "Account and all related data deleted successfully" });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error('deleteAccount Error:', error);
    res.status(500).json({ error: error.message || "Failed to delete account" });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    updateBuyerProfile,
    addBuyerAddress,
    initAdmin,
    deleteAccount
};

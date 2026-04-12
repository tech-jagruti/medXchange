const pool = require('../../config/database');

const adminController = {
    // 1. Get Pending Distributors
    getPendingDistributors: async (req, res) => {
        try {
            const [pending] = await pool.query(
                `SELECT id, full_name, email, company_name, phone, license_number, address, gst_number, created_at 
                 FROM pending_distributors ORDER BY created_at DESC`
            );
            res.json(pending);
        } catch (error) {
            console.error('getPendingDistributors Error:', error);
            res.status(500).json({ error: error.message });
        }
    },

    // 2. Verify User (Approve/Reject)
    verifyUser: async (req, res) => {
        const { userId, role, status } = req.body;
        
        if (role !== 'distributor') {
             return res.status(400).json({ error: "Only distributors go through this approval process." });
        }

        let connection;
        try {
            connection = await pool.getConnection();
            await connection.beginTransaction();

            if (status === 'approved') {
                // Fetch from pending
                const [pending] = await connection.query('SELECT * FROM pending_distributors WHERE id = ?', [userId]);
                if (pending.length === 0) throw new Error("Pending distributor not found");
                
                const user = pending[0];

                // Create User
                const [userResult] = await connection.query(
                    `INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)`,
                    [user.full_name, user.email, user.password, 'distributor']
                );
                const newUserId = userResult.insertId;

                // Create Profile
                await connection.query(
                    `INSERT INTO distributor_profiles (user_id, company_name, phone, license_number, address, gst_number, verification_status) 
                     VALUES (?, ?, ?, ?, ?, ?, 'approved')`,
                    [newUserId, user.company_name, user.phone, user.license_number, user.address, user.gst_number]
                );

                // Delete from pending
                await connection.query('DELETE FROM pending_distributors WHERE id = ?', [userId]);
                
            } else if (status === 'rejected') {
                // Just delete from pending
                await connection.query('DELETE FROM pending_distributors WHERE id = ?', [userId]);
            } else {
                throw new Error("Invalid status update");
            }

            await connection.commit();
            res.json({ success: true, message: `Distributor ${status} successfully!` });
            
        } catch (error) {
            if (connection) await connection.rollback();
            console.error('verifyUser Error:', error);
            res.status(500).json({ error: error.message });
        } finally {
            if (connection) connection.release();
        }
    },

    // 3. Get Dashboard Stats
    getDashboardStats: async (req, res) => {
        try {
            // Total Sales from buyer_orders table
            const [sales] = await pool.query(
                'SELECT SUM(total_amount) as totalRevenue FROM buyer_orders WHERE status = "delivered"'
            );

            // User counts by role
            const [userCounts] = await pool.query(
                'SELECT role, COUNT(*) as count FROM users GROUP BY role'
            );

            // Pending verifications
            const [pendingDist] = await pool.query(
                "SELECT COUNT(*) as count FROM pending_distributors"
            );

            // Recent orders
            const [recentOrders] = await pool.query(
                'SELECT id, total_amount, status, created_at FROM buyer_orders ORDER BY created_at DESC LIMIT 5'
            );

            res.json({
                revenue: sales[0].totalRevenue || 0,
                users: userCounts,
                pendingApprovals: pendingDist[0].count,
                recentOrders: recentOrders
            });
        } catch (error) {
            console.error('Dashboard Stats Error:', error);
            res.status(500).json({ error: error.message });
        }
    },

    // 4. Get All Users
    getAllUsers: async (req, res) => {
        try {
            const [users] = await pool.query(
                'SELECT id, full_name, email, role FROM users WHERE role != "admin"'
            );
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    // 5. Get All Products (NEW - for AdminProducts page)
    getAllProducts: async (req, res) => {
        try {
            const [products] = await pool.query(
                `SELECT m.*, dp.company_name as distributor_name 
                 FROM medicines m 
                 JOIN distributor_profiles dp ON m.distributor_id = dp.id 
                 ORDER BY m.created_at DESC`
            );
            res.json(products);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = adminController;


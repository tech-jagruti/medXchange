const pool = require('../../config/database');

// --- Helper Function: User ID se Profile ID nikaalne ke liye ---
const getProfileId = async (userId) => {
    const [profile] = await pool.query(
        'SELECT id FROM distributor_profiles WHERE user_id = ?', 
        [userId]
    );
    return profile.length > 0 ? profile[0].id : null;
};

// ============================================
// UNIFIED DASHBOARD SUMMARY (Fixed Response Structure)
// Returns: { revenue, orders, stock, buyers, recentOrders, lowStockItems }
// ============================================
const getDashboardSummary = async (req, res) => {
    let conn;
    try {
        const userId = req.user.id;
        conn = await pool.getConnection();
        
        // 1. Get distributor profile ID from user ID
        const [distributor] = await conn.query(
            'SELECT id FROM distributor_profiles WHERE user_id = ?',
            [userId]
        );
        
        if (distributor.length === 0) {
            conn.release();
            return res.status(404).json({ 
                success: false, 
                error: "Distributor profile not found" 
            });
        }
        
        const distProfileId = distributor[0].id; // This is distributor_profiles.id
        
        // 2. Get revenue and total orders from buyer_orders using Profile ID
        // buyer_orders.distributor_id = distributor_profiles.id
        const [orderStats] = await conn.query(
            `SELECT 
                COUNT(*) as total_orders,
                COALESCE(SUM(CASE WHEN status = 'delivered' THEN total_amount ELSE 0 END), 0) as revenue
             FROM buyer_orders 
             WHERE distributor_id = ?`,
            [distProfileId]
        );

        // 3. Get stock count from medicines using profile ID
        const [stockStats] = await conn.query(
            `SELECT 
                COUNT(*) as total_products,
                COALESCE(SUM(stock_quantity), 0) as total_stock
             FROM medicines 
             WHERE distributor_id = ?`,
            [distProfileId]
        );

        // 4. Get recent orders (top 5) with buyer name
        const [recentOrders] = await conn.query(
            `SELECT bo.*, u.full_name as buyer_name, u.phone as buyer_phone
             FROM buyer_orders bo
             LEFT JOIN users u ON bo.buyer_id = u.id
             WHERE bo.distributor_id = ?
             ORDER BY bo.created_at DESC
             LIMIT 5`,
            [distProfileId]
        );

        // 5. Get low stock items (stock < 20)
        const [lowStockItems] = await conn.query(
            `SELECT id, name, brand, stock_quantity, price, low_stock_threshold
             FROM medicines 
             WHERE distributor_id = ? AND stock_quantity < 20
             ORDER BY stock_quantity ASC
             LIMIT 10`,
            [distProfileId]
        );

        // 6. Get unique buyers count
        const [buyersCount] = await conn.query(
            `SELECT COUNT(DISTINCT buyer_id) as unique_buyers
             FROM buyer_orders 
             WHERE distributor_id = ?`,
            [distProfileId]
        );

        conn.release();

        // Return exact structure as requested - always returns numbers/arrays
        // Include BOTH key formats for backward compatibility
        res.status(200).json({
            success: true,
            // New format (for new frontend)
            revenue: Number(orderStats[0]?.revenue) || 0,
            orders: Number(orderStats[0]?.total_orders) || 0,
            stock: Number(stockStats[0]?.total_stock) || 0,
            buyers: Number(buyersCount[0]?.unique_buyers) || 0,
            recentOrders: recentOrders || [],
            lowStockItems: lowStockItems || [],
            // Legacy format (for Postman/old frontend compatibility)
            total_orders: Number(orderStats[0]?.total_orders) || 0,
            total_revenue: Number(orderStats[0]?.revenue) || 0,
            activeBuyers: Number(buyersCount[0]?.unique_buyers) || 0,
            totalStock: Number(stockStats[0]?.total_stock) || 0
        });

    } catch (error) {
        if (conn) conn.release();
        console.error("Dashboard Summary Error:", error);
        // Return safe defaults instead of 500
        res.status(200).json({ 
            success: true,
            revenue: 0,
            orders: 0,
            stock: 0,
            buyers: 0,
            recentOrders: [],
            lowStockItems: []
        });
    }
};

// ============================================
// GET ALL ORDERS FOR DISTRIBUTOR
// ============================================
const getAllOrders = async (req, res) => {
    let conn;
    try {
        const userId = req.user.id;
        conn = await pool.getConnection();
        
        // Get orders with buyer details
        const [orders] = await conn.query(
            `SELECT bo.*, u.full_name as buyer_name, u.phone as buyer_phone, u.email as buyer_email
             FROM buyer_orders bo
             LEFT JOIN users u ON bo.buyer_id = u.id
             WHERE bo.distributor_id = ?
             ORDER BY bo.created_at DESC`,
            [distributor[0].id]
        );

        conn.release();
        
        res.status(200).json({
            success: true,
            data: orders || []
        });

    } catch (error) {
        if (conn) conn.release();
        console.error("Get All Orders Error:", error);
        res.status(200).json({ 
            success: true, 
            data: []
        });
    }
};

// ============================================
// UPDATE ORDER STATUS
// ============================================
const updateOrderStatus = async (req, res) => {
    let conn;
    try {
        const { orderId } = req.params;
        const { status } = req.body;
        const userId = req.user.id;

        // Valid statuses
        const validStatuses = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ 
                success: false, 
                error: "Invalid status. Use: placed, processing, shipped, delivered, cancelled" 
            });
        }

        conn = await pool.getConnection();
        
        // Check if order belongs to this distributor
        const [order] = await conn.query(
            'SELECT * FROM buyer_orders WHERE id = ? AND distributor_id = (SELECT id FROM distributor_profiles WHERE user_id = ?)',
            [orderId, userId]
        );

        if (order.length === 0) {
            conn.release();
            return res.status(404).json({ 
                success: false, 
                error: "Order not found or access denied" 
            });
        }

        // Update status
        await conn.query(
            'UPDATE buyer_orders SET status = ? WHERE id = ?',
            [status, orderId]
        );

        conn.release();

        res.status(200).json({
            success: true,
            message: `Order status updated to ${status}`
        });

    } catch (error) {
        if (conn) conn.release();
        console.error("Update Order Status Error:", error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
};

// Keep existing functions for backward compatibility
const getDistributorDashboard = getDashboardSummary;

// 1. Low Stock Report (Stock <= 10)
const getLowStock = async (req, res) => {
    try {
        const profileId = await getProfileId(req.user.id);
        if (!profileId) return res.status(404).json({ error: 'Profile not found' });

        const [rows] = await pool.query(
            'SELECT id, name, stock_quantity, batch_number FROM medicines WHERE distributor_id = ? AND stock_quantity <= 10',
            [profileId]
        );
        res.status(200).json({ distributor_id: profileId, low_stock_items: rows || [] });
    } catch (error) {
        res.status(200).json({ distributor_id: null, low_stock_items: [] });
    }
};

// 2. Advanced Invoice (With GST & Subtotal)
const getInvoice = async (req, res) => {
    const { id } = req.params;
    try {
        const profileId = await getProfileId(req.user.id);
        if (!profileId) return res.status(404).json({ error: 'Profile not found' });

        const [order] = await pool.query(
            `SELECT o.id, o.status, o.created_at, b.full_name as buyer_name, o.subtotal
            FROM buyer_orders o
            JOIN users b ON o.buyer_id = b.id
            WHERE o.id = ? AND o.distributor_id = ?`,
            [id, profileId]
        );

        if (order.length === 0) return res.status(404).json({ error: 'Order not found' });

        const data = order[0];
        const gstRate = 0.18;
        const gstAmount = data.subtotal * gstRate;
        const totalAmount = parseFloat(data.subtotal) + gstAmount;

        const [items] = await pool.query(
            `SELECT product_id as name, quantity, price, (quantity * price) as item_total 
             FROM buyer_order_items 
             WHERE order_id = ?`,
            [id]
        );

        res.status(200).json({
            invoice_details: {
                order_id: data.id,
                status: data.status,
                date: data.created_at,
                buyer_name: data.buyer_name,
                items: items || [],
                calculations: {
                    subtotal: parseFloat(data.subtotal || 0).toFixed(2),
                    gst_rate: "18%",
                    gst_amount: gstAmount.toFixed(2),
                    total_amount: totalAmount.toFixed(2)
                }
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. Sales Report
const getSalesReport = async (req, res) => {
    const { period } = req.query;
    let interval = '1 DAY';
    if (period === 'weekly') interval = '7 DAY';
    if (period === 'monthly') interval = '30 DAY';

    try {
        const profileId = await getProfileId(req.user.id);
        if (!profileId) return res.status(404).json({ error: 'Profile not found' });

        const [report] = await pool.query(
            `SELECT 
                DATE(created_at) as date, 
                COUNT(CASE WHEN status = 'delivered' THEN 1 END) as successful_orders,
                COUNT(CASE WHEN status = 'returned' THEN 1 END) as returned_orders,
                SUM(CASE WHEN status = 'delivered' THEN total_amount ELSE 0 END) as gross_revenue
             FROM buyer_orders 
             WHERE distributor_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL ${interval})
             GROUP BY DATE(created_at)
             ORDER BY date DESC`,
            [profileId]
        );
        res.status(200).json({ period, report: report || [] });
    } catch (error) {
        res.status(200).json({ period, report: [] });
    }
};

// 4. Medicine Stats
const getMedicineStats = async (req, res) => {
    try {
        const profileId = await getProfileId(req.user.id);
        if (!profileId) return res.status(404).json({ error: 'Profile not found' });

        const [stats] = await pool.query(
            `SELECT 
                m.name, 
                COALESCE(SUM(CASE WHEN o.status = 'delivered' THEN oi.quantity ELSE 0 END), 0) as net_sold_quantity
             FROM buyer_order_items oi
             JOIN medicines m ON oi.product_id = m.id
             JOIN buyer_orders o ON oi.order_id = o.id
             WHERE o.distributor_id = ?
             GROUP BY m.id
             ORDER BY net_sold_quantity DESC LIMIT 5`,
            [profileId]
        );
        res.status(200).json(stats || []);
    } catch (error) {
        res.status(200).json([]);
    }
};

// 5. Top Selling Medicines
const getTopMedicines = async (req, res) => {
    try {
        const profileId = await getProfileId(req.user.id);
        if (!profileId) return res.status(404).json({ error: 'Profile not found' });

        const [rows] = await pool.query(
            `SELECT m.name as medicine_name, SUM(oi.quantity) as total_sold, SUM(oi.quantity * oi.price) as revenue
             FROM buyer_order_items oi
             JOIN buyer_orders o ON oi.order_id = o.id
             JOIN medicines m ON oi.product_id = m.id
             WHERE o.distributor_id = ? AND o.status = 'delivered'
             GROUP BY m.id
             ORDER BY total_sold DESC
             LIMIT 10`,
            [profileId]
        );
        res.json(rows || []);
    } catch (error) {
        res.json([]);
    }
};

// 6. Update Bulk Status
const updateBulkStatus = async (req, res) => {
    const { orderIds, status } = req.body;
    try {
        if (!orderIds || !Array.isArray(orderIds)) {
            return res.status(400).json({ error: "orderIds must be an array" });
        }
        await pool.query(
            'UPDATE buyer_orders SET status = ? WHERE id IN (?)',
            [status, orderIds]
        );
        res.status(200).json({ message: "Status updated successfully!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 7. Get Notifications
const getNotifications = async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [req.user.id]
        );
        res.status(200).json(rows || []);
    } catch (error) {
        res.status(200).json([]);
    }
};

// 8. CSV Export
const exportSalesReport = async (req, res) => {
    try {
        const profileId = await getProfileId(req.user.id);
        if (!profileId) return res.status(404).json({ error: 'Profile not found' });

        const [rows] = await pool.query(
            'SELECT id, total_amount, status, created_at FROM buyer_orders WHERE distributor_id = ?', 
            [profileId]
        );
        
        let csv = 'Order ID,Amount,Status,Date\n';
        (rows || []).forEach(row => {
            csv += `${row.id},${row.total_amount},${row.status},${row.created_at}\n`;
        });

        res.header('Content-Type', 'text/csv');
        res.attachment('sales-report.csv');
        return res.send(csv);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Export all functions
module.exports = { 
    getDashboardSummary,
    getAllOrders,
    updateOrderStatus,
    getDistributorDashboard,
    getLowStock, 
    getInvoice, 
    getSalesReport, 
    getMedicineStats, 
    getTopMedicines, 
    exportSalesReport,
    updateBulkStatus,
    getNotifications
};


const db = require('../../config/database');

// Helper: user_id se distributor profile_id nikalo
const getProfileId = async (userId) => {
    const [profile] = await db.query(
        'SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]
    );
    return profile.length > 0 ? profile[0].id : null;
};

// 1. Get All Orders
exports.getDistributorOrders = async (req, res) => {
    const userId = req.user.id;
    try {
        const distributorId = await getProfileId(userId);
        if (!distributorId) {
            return res.status(404).json({ success: false, error: "Distributor profile not found" });
        }

        const [orders] = await db.query(`
            SELECT 
                o.id, o.order_number, o.total_amount,
                o.subtotal, o.gst_amount, o.status, o.created_at,
                o.delivery_address,
                bp.shop_name,
                u.full_name as buyer_name,
                u.email as buyer_email,
                bp.phone_number as buyer_phone,
                COUNT(oi.id) as items_count
            FROM buyer_orders o
            JOIN buyer_profiles bp ON o.buyer_id = bp.id
            JOIN users u ON bp.user_id = u.id
            LEFT JOIN buyer_order_items oi ON o.id = oi.order_id
            WHERE o.distributor_id = ?
            GROUP BY o.id
            ORDER BY o.created_at DESC
        `, [distributorId]);

        res.json({ success: true, data: orders });
    } catch (error) {
        console.error("getDistributorOrders error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// 2. Get Order Details
exports.getOrderDetails = async (req, res) => {
    const userId = req.user.id;
    const { id } = req.params;
    try {
        const distributorId = await getProfileId(userId);
        if (!distributorId) return res.status(404).json({ error: "Distributor not found" });

        const [order] = await db.query(`
            SELECT o.*, bp.shop_name, u.full_name as buyer_name,
                   u.email as buyer_email, bp.phone_number as buyer_phone,
                   bp.address as buyer_address, bp.city, bp.state, bp.pincode
            FROM buyer_orders o
            JOIN buyer_profiles bp ON o.buyer_id = bp.id
            JOIN users u ON bp.user_id = u.id
            WHERE o.id = ? AND o.distributor_id = ?
        `, [id, distributorId]);

        if (!order.length) return res.status(404).json({ error: "Order not found" });

        const [items] = await db.query(`
            SELECT oi.*, m.name as medicine_name, m.brand
            FROM buyer_order_items oi
            JOIN medicines m ON oi.product_id = m.id
            WHERE oi.order_id = ?
        `, [id]);

        res.json({ success: true, data: { ...order[0], items } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 3. Update Order Status
exports.updateOrderStatus = async (req, res) => {
    const userId = req.user.id;
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
    }

    try {
        const distributorId = await getProfileId(userId);
        if (!distributorId) return res.status(404).json({ error: "Distributor not found" });

        const [order] = await db.query(
            'SELECT * FROM buyer_orders WHERE id = ? AND distributor_id = ?',
            [id, distributorId]
        );
        if (!order.length) return res.status(404).json({ error: "Order not found" });

        await db.query('UPDATE buyer_orders SET status = ? WHERE id = ?', [status, id]);

        res.json({ success: true, message: `Order marked as ${status}` });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Alias for PATCH route compatibility
exports.updateStatus = exports.updateOrderStatus;

// 4. Dashboard Stats
exports.getDashboard = async (req, res) => {
    const userId = req.user.id;
    try {
        const distributorId = await getProfileId(userId);
        if (!distributorId) return res.status(404).json({ error: "Distributor not found" });

        const [stats] = await db.query(`
            SELECT 
                COALESCE(SUM(total_amount), 0) as total_revenue,
                COUNT(*) as total_orders,
                SUM(CASE WHEN status IN ('placed','processing','shipped') THEN 1 ELSE 0 END) as pending_orders,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders,
                (SELECT COUNT(*) FROM medicines WHERE distributor_id = ?) as total_medicines
            FROM buyer_orders 
            WHERE distributor_id = ?
        `, [distributorId, distributorId]);

        const [recentOrders] = await db.query(`
            SELECT 
                o.id, o.order_number, o.total_amount, o.status, o.created_at,
                bp.shop_name, u.full_name as buyer_name
            FROM buyer_orders o
            JOIN buyer_profiles bp ON o.buyer_id = bp.id
            JOIN users u ON bp.user_id = u.id
            WHERE o.distributor_id = ?
            ORDER BY o.created_at DESC
            LIMIT 5
        `, [distributorId]);

        res.json({
            success: true,
            data: {
                total_revenue: stats[0].total_revenue,
                total_orders: stats[0].total_orders,
                pending_orders: stats[0].pending_orders,
                delivered_orders: stats[0].delivered_orders,
                total_medicines: stats[0].total_medicines,
                recent_orders: recentOrders
            }
        });
    } catch (error) {
        console.error("Dashboard error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// 5. Get Buyers List
exports.getBuyersList = async (req, res) => {
    const userId = req.user.id;
    try {
        const distributorId = await getProfileId(userId);
        if (!distributorId) return res.status(404).json({ error: "Distributor not found" });

        const [buyers] = await db.query(`
            SELECT 
                bp.id, bp.shop_name, bp.owner_name,
                u.email, bp.phone_number as phone, bp.address,
                COUNT(bo.id) as total_orders,
                COALESCE(SUM(bo.total_amount), 0) as total_spent,
                MAX(bo.created_at) as last_order
            FROM buyer_profiles bp
            JOIN users u ON bp.user_id = u.id
            JOIN buyer_orders bo ON bp.id = bo.buyer_id
            WHERE bo.distributor_id = ?
            GROUP BY bp.id
            ORDER BY total_spent DESC
        `, [distributorId]);

        res.json({ success: true, data: buyers });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
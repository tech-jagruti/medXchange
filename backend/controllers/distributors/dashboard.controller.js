const pool = require('../../config/database');

const getDashboardSummary = async (req, res) => {
    const userId = req.user.id;

    try {
        // ✅ FIX: pehle distributor_profiles se actual distributor id nikalo
        const [distProfile] = await pool.query(
            'SELECT id FROM distributor_profiles WHERE user_id = ?',
            [userId]
        );

        if (!distProfile.length) {
            return res.status(404).json({ error: "Distributor profile not found" });
        }

        const distributorId = distProfile[0].id;

        // 1. Orders and Revenue
        const [ordersMetrics] = await pool.query(`
            SELECT COUNT(*) as orders, COALESCE(SUM(total_amount), 0) as revenue
            FROM buyer_orders WHERE distributor_id = ?
        `, [distributorId]);

        // 2. Total Stock
        const [stockMetrics] = await pool.query(`
            SELECT COALESCE(SUM(stock_quantity), 0) as stock FROM medicines WHERE distributor_id = ?
        `, [distributorId]);

        // 3. Buyers
        const [buyersMetrics] = await pool.query(`
            SELECT COUNT(DISTINCT buyer_id) as buyers FROM buyer_orders WHERE distributor_id = ?
        `, [distributorId]);

        // 4. ✅ FIX: buyer_orders.buyer_id → buyer_profiles.id → users.id (correct chain)
        const [recentOrders] = await pool.query(`
            SELECT bo.id, bo.order_number, u.full_name as buyer_name, 
                   bp.shop_name, bo.total_amount, bo.status, bo.created_at
            FROM buyer_orders bo
            LEFT JOIN buyer_profiles bp ON bo.buyer_id = bp.id
            LEFT JOIN users u ON bp.user_id = u.id
            WHERE bo.distributor_id = ?
            ORDER BY bo.created_at DESC LIMIT 5
        `, [distributorId]);

        // 5. ✅ FIX: manufacturer as brand (frontend brand field expect karta hai)
        const [lowStockItems] = await pool.query(`
            SELECT id, name, manufacturer as brand, stock_quantity, price
            FROM medicines 
            WHERE distributor_id = ? AND stock_quantity < 20
            ORDER BY stock_quantity ASC LIMIT 10
        `, [distributorId]);

        res.json({
            revenue: Number(ordersMetrics[0].revenue) || 0,
            orders: Number(ordersMetrics[0].orders) || 0,
            stock: Number(stockMetrics[0].stock) || 0,
            buyers: Number(buyersMetrics[0].buyers) || 0,
            recentOrders: recentOrders || [],
            lowStockItems: lowStockItems.map(item => ({ ...item, threshold: 20 }))
        });

    } catch (error) {
        console.error("Dashboard Error:", error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getDashboardSummary };
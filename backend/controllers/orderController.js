const db = require('../config/database');
const { logAndNotify } = require('../helpers/logger');

// ============================================
// PLACE ORDER - Cash on Delivery
// ============================================
const placeOrder = async (req, res) => {
    const { distributor_id, total, subtotal, gst, payment_method } = req.body;
    const userId = req.user.id;
    let conn;

    console.log("=== PLACE ORDER DEBUG ===");
    console.log("User ID:", userId);
    console.log("Request Body:", req.body);
    console.log("========================");

    try {
        conn = await db.getConnection();
        await conn.beginTransaction();

        // 1. Get user profile with address and phone from users table
        const [user] = await conn.query(
            'SELECT id, full_name, phone, address FROM users WHERE id = ?', 
            [userId]
        );
        
        if (user.length === 0) {
            throw new Error("User not found");
        }
        
        const userAddress = user[0].address;
        const userPhone = user[0].phone;

        // 2. Validate phone exists
        if (!userPhone || userPhone.trim() === '') {
            return res.status(400).json({
                success: false,
                error: "Please add your phone number in Account Settings first"
            });
        }

        // 3. Validate delivery_address exists
        if (!userAddress || userAddress.trim() === '') {
            return res.status(400).json({
                success: false,
                error: "Please add your delivery address in Account Settings first"
            });
        }

        // 4. Get buyer profile for buyer_id
        const [buyer] = await conn.query(
            'SELECT id FROM buyer_profiles WHERE user_id = ?', 
            [userId]
        );
        
        if (buyer.length === 0) {
            throw new Error("Buyer profile not found");
        }
        
        const buyerId = buyer[0].id;

        // 5. Get active cart
        const [cart] = await conn.query(
            'SELECT * FROM buyer_carts WHERE buyer_id = ? AND status = "active"',
            [buyerId]
        );

        if (cart.length === 0) {
            throw new Error("No active cart found");
        }

        // 6. Get cart items
        const [items] = await conn.query(
            `SELECT ci.*, m.stock_quantity, m.name, m.distributor_id
             FROM buyer_cart_items ci
             JOIN medicines m ON ci.product_id = m.id
             WHERE ci.cart_id = ?`,
            [cart[0].id]
        );

        if (items.length === 0) {
            throw new Error("Cart is empty");
        }

        // 7. Validate stock
        for (let item of items) {
            if (item.stock_quantity < item.quantity) {
                throw new Error(`Insufficient stock for ${item.name}`);
            }
        }

        // 8. Calculate totals
        const calculatedSubtotal = items.reduce((sum, item) => sum + (item.quantity * item.price_snapshot), 0);
        const calculatedGST = calculatedSubtotal * 0.12;
        const calculatedTotal = calculatedSubtotal + calculatedGST;

        // 9. Generate order number
        const orderNumber = `ORD-${Date.now()}-${buyerId}`;

        // 10. Insert order with address from users table
        const [orderResult] = await conn.query(
            `INSERT INTO buyer_orders 
             (order_number, buyer_id, distributor_id, delivery_address, subtotal, gst_amount, total_amount, payment_method, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'placed')`,
            [orderNumber, buyerId, distributor_id, userAddress, calculatedSubtotal, calculatedGST, calculatedTotal, payment_method || 'COD']
        );

        const orderId = orderResult.insertId;
        console.log("Order created with ID:", orderId);

        // 11. Insert order items and update stock
        for (let item of items) {
            await conn.query(
                `INSERT INTO buyer_order_items (order_id, product_id, quantity, price, total) 
                 VALUES (?, ?, ?, ?, ?)`,
                [orderId, item.product_id, item.quantity, item.price_snapshot, item.quantity * item.price_snapshot]
            );

            await conn.query(
                'UPDATE medicines SET stock_quantity = stock_quantity - ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }

        // 12. Mark cart as converted
        await conn.query(
            'UPDATE buyer_carts SET status = "converted" WHERE id = ?',
            [cart[0].id]
        );

        // 13. Log notification
        try {
            await logAndNotify(conn, {
                userId: userId,
                role: 'BUYER',
                action: 'ORDER_PLACED',
                entityId: orderId,
                targetUserId: null,
                targetRole: 'DISTRIBUTOR',
                message: `New Order Received: #${orderNumber}`
            });
        } catch (logErr) {
            console.log("Notification log error (non-fatal):", logErr.message);
        }

        await conn.commit();

        console.log("Order placed successfully:", orderNumber);

        res.status(201).json({
            success: true,
            message: "Order placed successfully! Redirecting to My Orders...",
            order_number: orderNumber,
            orderId: orderId
        });

    } catch (error) {
        if (conn) await conn.rollback();
        console.error("Place Order Error:", error);
        res.status(400).json({
            success: false,
            error: error.message
        });
    } finally {
        if (conn) conn.release();
    }
};

// ============================================
// GET ORDER HISTORY
// ============================================
const getOrderHistory = async (req, res) => {
    const userId = req.user.id;
    
    try {
        const [orders] = await db.query(
            `SELECT o.*, d.company_name as distributor_name 
             FROM buyer_orders o
             JOIN distributor_profiles d ON o.distributor_id = d.id
             WHERE o.buyer_id = (SELECT id FROM buyer_profiles WHERE user_id = ?)
             ORDER BY o.created_at DESC`,
            [userId]
        );

        res.json({
            success: true,
            data: orders
        });
    } catch (error) {
        console.error("Get Order History Error:", error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ============================================
// GET ORDER DETAILS
// ============================================
const getOrderDetails = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const [order] = await db.query(
            `SELECT o.*, d.company_name as distributor_name 
             FROM buyer_orders o
             JOIN distributor_profiles d ON o.distributor_id = d.id
             WHERE o.id = ? AND o.buyer_id = (SELECT id FROM buyer_profiles WHERE user_id = ?)`,
            [id, userId]
        );

        if (order.length === 0) {
            return res.status(404).json({
                success: false,
                error: "Order not found"
            });
        }

        const [items] = await db.query(
            `SELECT oi.*, m.name as medicine_name, m.brand
             FROM buyer_order_items oi
             JOIN medicines m ON oi.product_id = m.id
             WHERE oi.order_id = ?`,
            [id]
        );

        res.json({
            success: true,
            data: {
                ...order[0],
                items
            }
        });
    } catch (error) {
        console.error("Get Order Details Error:", error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ============================================
// GET ALL ORDERS FOR DISTRIBUTOR
// ============================================
const getDistributorOrders = async (req, res) => {
    const distributorId = req.user.id;
    
    console.log("Getting orders for distributor:", distributorId);

    try {
        // Query buyer_orders table filtered by distributor_id
        const [orders] = await db.query(
            `SELECT * FROM buyer_orders 
             WHERE distributor_id = ? 
             ORDER BY created_at DESC`,
            [distributorId]
        );

        res.json({
            success: true,
            data: orders
        });
    } catch (error) {
        console.error("Get Distributor Orders Error:", error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// NEW: Distributor Dashboard Stats (for DistBuyers.jsx and Distributordashboard.jsx)
const getDistributorDashboard = async (req, res) => {
    const userId = req.user.id;
    let conn;
    
    try {
        conn = await db.getConnection();
        
        // Get distributor profile ID
        const [distributor] = await conn.query(
            'SELECT id FROM distributor_profiles WHERE user_id = ?',
            [userId]
        );
        
        if (distributor.length === 0) {
            return res.status(404).json({ 
                success: false, 
                error: "Distributor profile not found" 
            });
        }
        
        const distributorId = distributor[0].id;
        
        // Get stats
        const [stats] = await conn.query(
            `SELECT 
                COUNT(*) as total_orders,
                SUM(CASE WHEN status = 'placed' OR status = 'processing' THEN 1 ELSE 0 END) as pending_fulfillment,
                SUM(CASE WHEN status = 'delivered' AND payment_method = 'PAID' THEN total_amount ELSE 0 END) as total_revenue
             FROM buyer_orders 
             WHERE distributor_id = ?`,
            [distributorId]
        );

        // Get recent orders
        const [recentOrders] = await conn.query(
            `SELECT o.*, u.full_name as buyer_name
             FROM buyer_orders o
             LEFT JOIN users u ON o.buyer_id = u.id
             WHERE o.distributor_id = ?
             ORDER BY o.created_at DESC
             LIMIT 5`,
            [distributorId]
        );

        // Get low stock items
        const [lowStockItems] = await conn.query(
            `SELECT id, name, stock_quantity, manufacturer
             FROM medicines 
             WHERE distributor_id = ? AND stock_quantity <= 10
             ORDER BY stock_quantity ASC
             LIMIT 5`,
            [distributorId]
        );

        res.json({
            success: true,
            orders: stats[0].total_orders || 0,
            pending_fulfillment: stats[0].pending_fulfillment || 0,
            total_revenue: stats[0].total_revenue || 0,
            revenue: stats[0].total_revenue || 0,
            stock: lowStockItems.length,
            buyers: 0, // Placeholder - would need distinct buyer count query
            recentOrders: recentOrders,
            lowStockItems: lowStockItems
        });
    } catch (error) {
        console.error("Get Distributor Dashboard Error:", error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    } finally {
        if (conn) conn.release();
    }
};

module.exports = {
    placeOrder,
    getOrderHistory,
    getOrderDetails,
    getDistributorOrders,
    getDistributorDashboard
};


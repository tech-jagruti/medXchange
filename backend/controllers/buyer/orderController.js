const db = require('../../config/database');
const { logAndNotify } = require('../../helpers/logger');
const PDFDocument = require('pdfkit');

const getBuyerAddresses = async (req, res) => {
    try {
        const userId = req.user.id;
        const [profiles] = await db.query(
            'SELECT id, address FROM buyer_profiles WHERE user_id = ?', [userId]
        );
        if (profiles.length === 0) {
            return res.json({ success: true, data: [] });
        }
        
        const buyer = profiles[0];
        const buyerId = buyer.id;
        const profileAddressText = buyer.address;

        const [addresses] = await db.query(
            'SELECT * FROM buyer_addresses WHERE buyer_id = ? ORDER BY is_default DESC, created_at DESC',
            [buyerId]
        );

        // If profile address exists and list is empty, or we want to show it as an option
        // We'll add it as a "virtual" address if it's not empty
        let combinedAddresses = [...addresses];
        
        if (profileAddressText && profileAddressText.trim() !== "") {
            // Check if this address is already in the list (simple string check)
            const exists = addresses.some(a => 
                profileAddressText.includes(a.address_line) || a.address_line.includes(profileAddressText)
            );
            
            if (!exists) {
                combinedAddresses.unshift({
                    id: 'profile',
                    buyer_id: buyerId,
                    address_line: profileAddressText,
                    city: 'See Profile',
                    state: '',
                    pincode: '',
                    is_default: addresses.length === 0,
                    is_profile_addr: true
                });
            }
        }

        res.json({ success: true, data: combinedAddresses });
    } catch (error) {
        console.error("getBuyerAddresses Error:", error.message);
        res.status(500).json({ success: false, error: error.message });
    }
};

// 1. Place Order
const placeOrder = async (req, res) => {
    const { address_id } = req.body;
    const userId = req.user.id;
    let conn;
    try {
        conn = await db.getConnection();
        await conn.beginTransaction();

        const [buyer] = await conn.query('SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]);

        if (!address_id) throw new Error("Address is required. Please select a delivery address.");

        let deliveryAddress = "";

        if (address_id === 'profile') {
            const [profile] = await conn.query('SELECT address FROM buyer_profiles WHERE id = ?', [buyer[0].id]);
            if (!profile[0].address) throw new Error("Profile address is empty.");
            deliveryAddress = profile[0].address;
        } else {
            const [addressResult] = await conn.query(
                'SELECT * FROM buyer_addresses WHERE id = ? AND buyer_id = ?',
                [address_id, buyer[0].id]
            );
            if (addressResult.length === 0) throw new Error("Invalid address selected.");

            const selectedAddress = addressResult[0];
            deliveryAddress = [
                selectedAddress.address_line,
                selectedAddress.city,
                selectedAddress.state,
                selectedAddress.pincode
            ].filter(Boolean).join(', ');
        }

        const [cart] = await conn.query(
            'SELECT * FROM buyer_carts WHERE buyer_id = ? AND status = "active"', [buyer[0].id]
        );
        if (cart.length === 0) throw new Error("No active cart found");

        const [items] = await conn.query(
            `SELECT ci.*, m.stock_quantity, m.name, d.user_id as dist_user_id 
             FROM buyer_cart_items ci 
             JOIN medicines m ON ci.product_id = m.id 
             JOIN distributor_profiles d ON m.distributor_id = d.id
             WHERE ci.cart_id = ?`, [cart[0].id]
        );

        let subtotal = 0;
        for (let item of items) {
            if (item.stock_quantity === 0) {
                throw new Error(`Out of stock: ${item.name}`);
            }
            if (item.stock_quantity === 5 && item.quantity > 5) {
                throw new Error(`Stock is limited for ${item.name}. You can only order up to 5 units.`);
            }
            if (item.stock_quantity < item.quantity) {
                throw new Error(`Only ${item.stock_quantity} units available for ${item.name}`);
            }
            subtotal += item.quantity * item.price_snapshot;
        }
        const gst = subtotal * 0.18;
        const total = subtotal + gst;
        const orderNumber = `ORD-${Date.now()}-${buyer[0].id}`;

        const [orderResult] = await conn.query(
            `INSERT INTO buyer_orders (order_number, buyer_id, distributor_id, delivery_address, subtotal, gst_amount, total_amount, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, 'placed')`,
            [orderNumber, buyer[0].id, cart[0].distributor_id, deliveryAddress, subtotal, gst, total]
        );
        const orderId = orderResult.insertId;

        await logAndNotify(conn, {
            userId, role: 'BUYER', action: 'ORDER_PLACED', entityId: orderId,
            targetUserId: items[0].dist_user_id, targetRole: 'DISTRIBUTOR',
            message: `New Order Received: #${orderNumber}`
        });

        for (let item of items) {
            await conn.query(
                'INSERT INTO buyer_order_items (order_id, product_id, quantity, price, total) VALUES (?, ?, ?, ?, ?)',
                [orderId, item.product_id, item.quantity, item.price_snapshot, item.quantity * item.price_snapshot]
            );
            await conn.query(
                'UPDATE medicines SET stock_quantity = stock_quantity - ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }

        await conn.query('UPDATE buyer_carts SET status = "converted" WHERE id = ?', [cart[0].id]);
        await conn.commit();
        res.status(201).json({ success: true, order_number: orderNumber, orderId });
    } catch (error) {
        if (conn) await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        if (conn) conn.release();
    }
};

const cancelOrderByBuyer = async (req, res) => {
    const orderId = req.params.id;
    const userId = req.user.id;
    let conn;
    try {
        conn = await db.getConnection();
        await conn.beginTransaction();

        const [buyer] = await conn.query('SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]);
        if (!buyer.length) throw new Error("Buyer not found");

        const [order] = await conn.query(
            'SELECT * FROM buyer_orders WHERE id = ? AND buyer_id = ?', [orderId, buyer[0].id]
        );
        if (!order.length) return res.status(404).json({ success: false, error: "Order not found" });
        if (order[0].status !== 'placed') return res.status(400).json({ success: false, error: "Only placed orders can be cancelled" });

        const [items] = await conn.query(
            'SELECT product_id, quantity FROM buyer_order_items WHERE order_id = ?', [orderId]
        );
        for (const item of items) {
            await conn.query(
                'UPDATE medicines SET stock_quantity = stock_quantity + ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }

        await conn.query('UPDATE buyer_orders SET status = "cancelled" WHERE id = ?', [orderId]);
        await conn.commit();
        res.json({ success: true, message: "Order cancelled successfully" });
    } catch (error) {
        if (conn) await conn.rollback();
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (conn) conn.release();
    }
};

const getBuyerDashboard = async (req, res) => {
    let conn;
    try {
        conn = await db.getConnection();
        const [profiles] = await conn.query(
            'SELECT id FROM buyer_profiles WHERE user_id = ?', [req.user.id]
        );
        if (profiles.length === 0) return res.status(404).json({ success: false, error: "Profile not found" });

        const buyerId = profiles[0].id;
        const [[{ total_orders }]] = await conn.query('SELECT COUNT(*) as total_orders FROM buyer_orders WHERE buyer_id = ?', [buyerId]);
        const [[{ pending_orders }]] = await conn.query('SELECT COUNT(*) as pending_orders FROM buyer_orders WHERE buyer_id = ? AND status IN ("placed","processing","shipped")', [buyerId]);
        const [[{ delivered_orders }]] = await conn.query('SELECT COUNT(*) as delivered_orders FROM buyer_orders WHERE buyer_id = ? AND status = "delivered"', [buyerId]);
        const [[{ total_spent }]] = await conn.query('SELECT COALESCE(SUM(total_amount),0) as total_spent FROM buyer_orders WHERE buyer_id = ? AND status != "cancelled"', [buyerId]);

        const [recent_orders] = await conn.query(`
           SELECT o.id, o.order_number, o.total_amount, o.status, o.created_at,
                  dp.company_name as distributor_name
           FROM buyer_orders o
           JOIN distributor_profiles dp ON o.distributor_id = dp.id
           WHERE o.buyer_id = ?
           ORDER BY o.created_at DESC LIMIT 5
        `, [buyerId]);

        return res.status(200).json({
            success: true,
            data: { total_orders, pending_orders, delivered_orders, total_spent, recent_orders }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    } finally {
        if (conn) conn.release();
    }
};

const raiseDispute = async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;
    let conn;
    try {
        conn = await db.getConnection();
        await conn.beginTransaction();
        const [order] = await conn.query(
            `SELECT o.id, o.order_number, d.user_id as dist_user_id FROM buyer_orders o 
             JOIN distributor_profiles d ON o.distributor_id = d.id WHERE o.id = ? AND o.status = 'delivered'`, [id]
        );
        if (order.length === 0) throw new Error("Dispute only allowed for delivered orders.");
        await conn.query("INSERT INTO order_disputes (order_id, reason, status) VALUES (?, ?, 'OPEN')", [id, reason]);
        await logAndNotify(conn, {
            userId, role: 'BUYER', action: 'DISPUTE_RAISED', entityId: id,
            targetUserId: order[0].dist_user_id, targetRole: 'DISTRIBUTOR',
            message: `Dispute raised for Order #${order[0].order_number}`
        });
        await conn.commit();
        res.json({ success: true, message: "Dispute raised successfully" });
    } catch (error) {
        if (conn) await conn.rollback();
        res.status(400).json({ error: error.message });
    } finally {
        if (conn) conn.release();
    }
};

const getNotifications = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC", [req.user.id]
        );
        res.json({ success: true, notifications: rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const markNotificationRead = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    try {
        await db.query("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?", [id, userId]);
        res.json({ success: true, message: "Notification marked as read" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const reorder = async (req, res) => {
    res.json({ message: "Reorder logic coming soon" });
};

const getBuyerOrders = async (req, res) => {
    const userId = req.user.id;
    let conn;
    try {
        conn = await db.getConnection();
        const [buyer] = await conn.query('SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]);
        if (buyer.length === 0) return res.status(404).json({ success: false, error: "Buyer profile not found" });

        const [orders] = await conn.query(
            `SELECT o.*, d.company_name as distributor_name 
             FROM buyer_orders o
             LEFT JOIN distributor_profiles d ON o.distributor_id = d.id
             WHERE o.buyer_id = ?
             ORDER BY o.created_at DESC`,
            [buyer[0].id]
        );
        res.json({ success: true, data: orders });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (conn) conn.release();
    }
};

const getOrderDetails = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    let conn;
    try {
        conn = await db.getConnection();
        const [buyer] = await conn.query('SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]);
        if (buyer.length === 0) return res.status(404).json({ success: false, error: "Buyer profile not found" });

        const [order] = await conn.query(
            `SELECT o.*, d.company_name as distributor_name, d.address as distributor_address
             FROM buyer_orders o
             LEFT JOIN distributor_profiles d ON o.distributor_id = d.id
             WHERE o.id = ? AND o.buyer_id = ?`,
            [id, buyer[0].id]
        );
        if (order.length === 0) return res.status(404).json({ success: false, error: "Order not found" });

        const [items] = await conn.query(
            `SELECT oi.*, m.name as medicine_name, m.brand
             FROM buyer_order_items oi
             LEFT JOIN medicines m ON oi.product_id = m.id
             WHERE oi.order_id = ?`, [id]
        );
        res.json({ success: true, data: { ...order[0], items } });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (conn) conn.release();
    }
};

const downloadInvoice = async (req, res) => {
    let conn;
    try {
        const { id } = req.params;
        conn = await db.getConnection();
        const [orderResult] = await conn.query(`
            SELECT o.*, b.shop_name, b.phone_number as buyer_phone,
                   o.delivery_address as buyer_address,
                   dp.company_name as distributor_name
            FROM buyer_orders o
            JOIN buyer_profiles b ON o.buyer_id = b.id
            JOIN distributor_profiles dp ON o.distributor_id = dp.id
            WHERE o.id = ?`, [id]);

        if (orderResult.length === 0) return res.status(404).json({ error: "Order not found" });
        const orderInfo = orderResult[0];

        const [items] = await conn.query(`
            SELECT oi.*, m.name FROM buyer_order_items oi
            JOIN medicines m ON oi.product_id = m.id
            WHERE oi.order_id = ?`, [id]);

        const doc = new PDFDocument({ margin: 50 });
        res.setHeader('Content-disposition', `attachment; filename="Invoice_${orderInfo.order_number}.pdf"`);
        res.setHeader('Content-type', 'application/pdf');
        doc.pipe(res);

        doc.fontSize(24).fillColor('#016B61').text('MedXchange Invoice', { align: 'center' }).moveDown();
        doc.fillColor('#000000').fontSize(10);
        doc.text(`Order Number: ${orderInfo.order_number}`, 50, 100);
        doc.text(`Date: ${new Date(orderInfo.created_at).toLocaleDateString()}`, 50, 115);
        doc.moveDown();

        doc.fontSize(12).text('Buyer Details:', 50, 150, { underline: true });
        doc.fontSize(10).text(`Shop: ${orderInfo.shop_name}`, 50, 170);
        doc.text(`Address: ${orderInfo.buyer_address || 'N/A'}`, 50, 185);
        doc.fontSize(12).text('Distributor:', 350, 150, { underline: true });
        doc.fontSize(10).text(`${orderInfo.distributor_name}`, 350, 170);
        doc.moveDown();

        const tableTop = 250;
        doc.fontSize(10).font('Helvetica-Bold');
        doc.text('Medicine', 50, tableTop);
        doc.text('Qty', 250, tableTop);
        doc.text('Price', 350, tableTop);
        doc.text('Total', 450, tableTop);
        doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        doc.font('Helvetica');
        let i = 0;
        items.forEach(item => {
            const y = tableTop + 30 + (i * 25);
            doc.text(item.name, 50, y);
            doc.text(item.quantity.toString(), 250, y);
            doc.text(`INR ${item.price}`, 350, y);
            doc.text(`INR ${item.total}`, 450, y);
            i++;
        });

        const footerTop = tableTop + 50 + (i * 25);
        doc.moveTo(50, footerTop).lineTo(550, footerTop).stroke();

        const subtotal = Number(orderInfo.subtotal);
        const gst = Number(orderInfo.gst_amount);
        const total = subtotal + gst;

        doc.text(`Subtotal: INR ${subtotal.toFixed(2)}`, 400, footerTop + 20);
        doc.text(`GST (18%): INR ${gst.toFixed(2)}`, 400, footerTop + 35);
        doc.fontSize(14).font('Helvetica-Bold').fillColor('#016B61')
            .text(`Grand Total: INR ${total.toFixed(2)}`, 350, footerTop + 60);
        doc.moveDown();
        doc.fillColor('#000000').font('Helvetica').fontSize(10)
            .text('Thank you for your order!', { align: 'center', margin: 50 });
        doc.end();
    } catch (error) {
        console.error("PDF Error:", error.message);
        res.status(500).json({ error: error.message });
    } finally {
        if (conn) conn.release();
    }
};

module.exports = {
    placeOrder,
    getBuyerAddresses,
    getBuyerOrders,
    getOrderDetails,
    cancelOrderByBuyer,
    raiseDispute,
    reorder,
    getNotifications,
    markNotificationRead,
    getBuyerDashboard,
    downloadInvoice
};
const pool = require('../../../config/database');

// --- Helper: Generate Professional Invoice Number ---
const generateInvoiceNumber = async () => {
    const year = new Date().getFullYear();
    // Transaction safe count lene ke liye connection pass karna behtar hota hai, 
    // par abhi simple rakhte hain
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM invoices');
    const nextNumber = (rows[0].count + 1).toString().padStart(4, '0');
    return `INV-${year}-${nextNumber}`;
};

// --- Core Logic: Initiate Payment & Workflow ---
const initiatePayment = async (req, res) => {
    const { order_id, payment_method } = req.body;
    const user_id = req.user.id; 

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Fetch Buyer Profile using User ID
        const [profiles] = await connection.query(
            'SELECT id FROM buyer_profiles WHERE user_id = ?',
            [user_id]
        );

        if (profiles.length === 0) {
            throw new Error("Engineering Error: User linked profile not found.");
        }
        
        const actual_buyer_id = profiles[0].id; 

        // 2. Validate Order Existence and Ownership
        const [orders] = await connection.query(
            'SELECT total_amount, distributor_id, status FROM buyer_orders WHERE id = ? AND buyer_id = ?',
            [Number(order_id), actual_buyer_id] 
        );

        if (orders.length === 0) {
            throw new Error(`Invalid Order: ID ${order_id} does not belong to this buyer.`);
        }

        const order = orders[0];

        // 3. REAL-WORLD LOGIC: Payment Status Mapping
        // COD (Cash on Delivery) is always 'PENDING' until physical delivery.
        // Online payments (if integrated later) would be 'PAID'.
        const p_status = (payment_method === 'COD') ? 'PENDING' : 'PAID'; 

        // 4. Record Payment Entry
        await connection.query(
            `INSERT INTO payments (order_id, buyer_id, distributor_id, amount, payment_method, payment_status) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [Number(order_id), actual_buyer_id, order.distributor_id, order.total_amount, payment_method, p_status]
        );

        // 5. Atomic Update: Order Status and Payment State
        // Order moves to 'processing' so the distributor can start fulfillment.
        await connection.query(
            'UPDATE buyer_orders SET payment_status = ?, status = "processing" WHERE id = ?',
            [p_status, Number(order_id)]
        );

        // 6. Generate Financial Records (Invoice)
        const subtotal = order.total_amount / 1.18; // Assuming 18% GST
        const gst_amount = order.total_amount - subtotal;
        const invoice_no = await generateInvoiceNumber();

        await connection.query(
            `INSERT INTO invoices (order_id, invoice_number, subtotal, gst_amount, total_amount) 
             VALUES (?, ?, ?, ?, ?)`,
            [Number(order_id), invoice_no, subtotal, gst_amount, order.total_amount]
        );

        // 7. Push Notification (Real-time data update)
        await connection.query(
            'INSERT INTO notifications (user_id, order_id, message) VALUES (?, ?, ?)',
            [user_id, order_id, `Your payment method ${payment_method} is confirmed for Order #${order_id}. Status: Processing.`]
        );

        await connection.commit();
        
        res.status(201).json({ 
            success: true, 
            message: "Workflow Success: Order is now in processing.", 
            data: {
                invoice_no,
                payment_status: p_status,
                order_status: "processing",
                order_id: order_id
            }
        });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error("Critical System Error:", error.message);
        res.status(400).json({ error: error.message });
    } finally {
        if (connection) connection.release();
    }
};

module.exports = { initiatePayment };
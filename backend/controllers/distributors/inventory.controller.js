const pool = require('../../config/database');

const handleInventoryEffect = async (orderId, newStatus, connection) => {
   // This ensures we get the distributor_id specifically from the orders table
const [items] = await connection.query(
    `SELECT oi.medicine_id, oi.quantity, o.distributor_id 
     FROM order_items oi 
     JOIN orders o ON oi.order_id = o.id 
     WHERE o.id = ?`, 
    [orderId]
);

    for (const item of items) {
        if (newStatus === 'delivered') {
            // SALE: Stock was already deducted at 'pending' (Phase 2), 
            // Phase 3 simply logs the finalized sale.
            await connection.query(
                'INSERT INTO inventory_logs (distributor_id, medicine_id, change_type, quantity, reference_order_id) VALUES (?, ?, "SALE", ?, ?)',
                [item.distributor_id, item.medicine_id, item.quantity, orderId]
            );
        } 
        else if (newStatus === 'cancelled') {
            // CANCEL: Restore stock
            await connection.query(
                'UPDATE medicines SET stock_quantity = stock_quantity + ? WHERE id = ?',
                [item.quantity, item.medicine_id]
            );

            await connection.query(
                'INSERT INTO inventory_logs (distributor_id, medicine_id, change_type, quantity, reference_order_id) VALUES (?, ?, "CANCEL", ?, ?)',
                [item.distributor_id, item.medicine_id, item.quantity, orderId]
            );
        }

        // Check for Low Stock Alert
        const [med] = await connection.query('SELECT stock_quantity FROM medicines WHERE id = ?', [item.medicine_id]);
        if (med[0].stock_quantity <= 10) {
            await connection.query(
                'INSERT INTO low_stock_alerts (distributor_id, medicine_id, current_stock) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE current_stock = ?',
                [item.distributor_id, item.medicine_id, med[0].stock_quantity, med[0].stock_quantity]
            );
        } else {
            // Remove alert if stock is now above threshold (e.g., after a cancellation)
            await connection.query('DELETE FROM low_stock_alerts WHERE medicine_id = ?', [item.medicine_id]);
        }
    }
};

module.exports = { handleInventoryEffect };
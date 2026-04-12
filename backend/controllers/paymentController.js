const db = require('../config/database');

exports.initiatePayment = async (req, res) => {
  const { order_id, payment_method, payment_details } = req.body;
  
  if (!order_id || !payment_method) {
    return res.status(400).json({ message: 'Order ID and Payment Method are required' });
  }
  
  try {
    const buyerId = req.user.id;
    
    // Find order
    const [orders] = await db.execute(
      'SELECT id, total_amount, status FROM buyer_orders WHERE id = ? AND buyer_id = ?',
      [order_id, buyerId]
    );
    
    if (orders.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    const order = orders[0];
    
    if (order.status !== 'placed') {
      return res.status(400).json({ message: 'Order already processed' });
    }
    
    // Generate transaction ref
    const ref = payment_method === 'COD' 
      ? `COD-${Date.now()}` 
      : `TXN-${Date.now()}`;
      
    // Begin transaction
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
      // Update order status and payment method
      await connection.execute(
        'UPDATE buyer_orders SET payment_method = ?, status = ? WHERE id = ?',
        [payment_method, 'processing', order_id]
      );
      
      // Attempt to insert payment record if the table exists
      // Check if table exists first to avoid crashing if schema is missing
      const [tables] = await connection.execute('SHOW TABLES LIKE "payments"');
      
      if (tables.length > 0) {
        await connection.execute(
          'INSERT INTO payments (order_id, amount, method, status, transaction_ref) VALUES (?, ?, ?, ?, ?)',
          [order_id, order.total_amount, 'COD', 'pending', ref]
        );
      } else {
        console.warn('Payments table does not exist, skipping payment record insert');
      }
      
      await connection.commit();
      
      return res.status(200).json({ 
        success: true, 
        message: 'Order confirmed! Pay on delivery.', 
        transaction_ref: ref, 
        order_id 
      });
      
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
    
  } catch (error) {
    console.error('Payment initiation error:', error);
    return res.status(500).json({ message: 'Internal server error while processing payment' });
  }
};

const db = require('../config/database');

class Order {

  static create(orderData, callback) {
    const { buyer_id, delivery_address, notes, items } = orderData;

    if (!buyer_id || !items || !Array.isArray(items) || items.length === 0) {
      return callback(new Error('Buyer ID and at least one item are required'));
    }

    let total_amount = 0;
    items.forEach(item => {
      if (!item.medicine_id || !item.quantity || !item.price_per_unit) {
        return callback(new Error('Each item must have medicine_id, quantity, and price_per_unit'));
      }
      total_amount += item.quantity * item.price_per_unit;
    });

    const orderSql = `
      INSERT INTO orders
      (buyer_id, total_amount, delivery_address, notes, status)
      VALUES (?, ?, ?, ?, 'pending')
    `;

    db.query(orderSql, [buyer_id, total_amount, delivery_address || null, notes || null], (err, orderResult) => {
      if (err) return callback(err);

      const orderId = orderResult?.insertId;
      if (!orderId) return callback(new Error('Failed to create order, no ID returned'));

      const itemSql = `
        INSERT INTO order_items
        (order_id, medicine_id, quantity, price_per_unit, subtotal)
        VALUES ?
      `;

      const itemValues = items.map(item => [
        orderId,
        item.medicine_id,
        item.quantity,
        item.price_per_unit,
        item.quantity * item.price_per_unit
      ]);

      db.query(itemSql, [itemValues], (err2) => {
        if (err2) return callback(err2);

        callback(null, { order_id: orderId, total_amount });
      });
    });
  }

  static getAll(userId, role, callback) {
    if (!userId || !role) return callback(new Error('User ID and role are required'));

    let sql = `SELECT * FROM orders`;
    const values = [];

    if (role !== 'admin') {
      sql += ` WHERE buyer_id = ?`;
      values.push(userId);
    }

    sql += ` ORDER BY created_at DESC`;

    db.query(sql, values, callback);
  }

  static findById(id, callback) {
    if (!id) return callback(new Error('Order ID is required'));

    const sql = `
      SELECT o.*, oi.*, m.name, m.manufacturer, m.category
      FROM orders o
      JOIN order_items oi ON o.id = oi.order_id
      JOIN medicines m ON oi.medicine_id = m.id
      WHERE o.id = ?
    `;

    db.query(sql, [id], callback);
  }

  static updateStatus(id, status, callback) {
    if (!id || !status) return callback(new Error('Order ID and status are required'));

    const sql = `UPDATE orders SET status = ? WHERE id = ?`;
    db.query(sql, [status, id], callback);
  }

  static getUserStats(userId, callback) {
    if (!userId) return callback(new Error('User ID is required'));

    const sql = `SELECT status, total_amount FROM orders WHERE buyer_id = ?`;

    db.query(sql, [userId], (err, results) => {
      if (err) return callback(err);

      const stats = {
        total_orders: results.length,
        total_spent: results.reduce((s, o) => s + Number(o.total_amount), 0),
        pending: results.filter(o => o.status === 'pending').length,
        confirmed: results.filter(o => o.status === 'confirmed').length,
        shipped: results.filter(o => o.status === 'shipped').length,
        delivered: results.filter(o => o.status === 'delivered').length,
        cancelled: results.filter(o => o.status === 'cancelled').length
      };

      callback(null, stats);
    });
  }
}

module.exports = Order;

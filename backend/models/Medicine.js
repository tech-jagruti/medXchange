const db = require('../config/database');

class Medicine {

  // Create new medicine
  static create(data, callback) {
    const sql = `
      INSERT INTO medicines
      (name, description, manufacturer, price, stock_quantity, category, expiry_date, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
      data.name,
      data.description || null,
      data.manufacturer || null,
      data.price,
      data.stock_quantity || 0,
      data.category || null,
      data.expiry_date || null,
      data.created_by
    ], callback);
  }

  // Get all medicines
  static getAll(filters, callback) {
    let sql = `SELECT * FROM medicines WHERE 1=1`;
    const values = [];

    if (filters.category) {
      sql += ` AND category = ?`;
      values.push(filters.category);
    }

    if (filters.search) {
      sql += ` AND name LIKE ?`;
      values.push(`%${filters.search}%`);
    }

    sql += ` ORDER BY created_at DESC`;

    db.query(sql, values, callback);
  }

  // Get medicine by ID
  static findById(id, callback) {
    const sql = `SELECT * FROM medicines WHERE id = ?`;
    db.query(sql, [id], callback);
  }

  // Update medicine
  static update(id, data, callback) {
    const sql = `UPDATE medicines SET name = ?, description = ?, manufacturer = ?, price = ?, stock_quantity = ?, category = ?, expiry_date = ? WHERE id = ?`;

    db.query(sql, [
      data.name,
      data.description,
      data.manufacturer,
      data.price,
      data.stock_quantity,
      data.category,
      data.expiry_date,
      id
    ], callback);
  }

  // Delete medicine
  static delete(id, callback) {
    const sql = `DELETE FROM medicines WHERE id = ?`;
    db.query(sql, [id], callback);
  }

  // Update stock
  static updateStock(id, quantity, callback) {
    const sql = `UPDATE medicines SET stock_quantity = ? WHERE id = ?`;
    db.query(sql, [quantity, id], callback);
  }
}

module.exports = Medicine;

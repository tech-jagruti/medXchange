const db = require('../config/database');

class User {

  static create(userData, callback) {
    const sql = `
      INSERT INTO users
      (email, password, role, full_name, phone, address)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        userData.email,
        userData.password,
        userData.role,
        userData.full_name,
        userData.phone || null,
        userData.address || null
      ],
      callback
    );
  }

  static findByEmail(email, callback) {
    const sql = `SELECT * FROM users WHERE email = ? LIMIT 1`;
    db.query(sql, [email], callback);
  }

  static findById(id, callback) {
    const sql = `SELECT * FROM users WHERE id = ?`;
    db.query(sql, [id], callback);
  }

  static getAll(callback) {
    const sql = `
      SELECT id, email, role, full_name, phone, address, created_at
      FROM users
      ORDER BY created_at DESC
    `;
    db.query(sql, callback);
  }

  static update(id, userData, callback) {
    const sql = `
      UPDATE users
      SET full_name = ?, phone = ?, address = ?
      WHERE id = ?
    `;

    db.query(
      sql,
      [
        userData.full_name,
        userData.phone || null,
        userData.address || null,
        id
      ],
      callback
    );
  }
}

module.exports = User;

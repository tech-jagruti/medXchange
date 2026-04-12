const pool = require('../config/database');

/**
 * @param {number} distributor_id 
 * @param {string} action 
 * @param {string} entity 
 * @param {number} entity_id 
 * @param {object} oldVal 
 * @param {object} newVal 
 */
const logAction = async (distributor_id, action, entity, entity_id, oldVal = null, newVal = null) => {
    try {
        await pool.query(
            `INSERT INTO audit_logs (distributor_id, action, entity_type, entity_id, old_value, new_value) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                distributor_id, 
                action, 
                entity, 
                entity_id, 
                oldVal ? JSON.stringify(oldVal) : null, 
                newVal ? JSON.stringify(newVal) : null
            ]
        );
        console.log(`✅ Audit Log Created: ${action}`);
    } catch (err) {
        console.error("❌ Audit Logging Failed:", err.message);
    }
};

module.exports = { logAction };
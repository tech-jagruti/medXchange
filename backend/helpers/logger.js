const pool = require('../config/database');

const logAndNotify = async (conn, data) => {
    try {
        await conn.query(
            "INSERT INTO `audit_logs` (`user_id`, `role`, `action`, `entity_id`, `entity_type`) VALUES (?, ?, ?, ?, ?)",
            [data.userId, data.role, data.action, data.entityId, data.entityType || 'ORDER']
        );

        await conn.query(
            "INSERT INTO `notifications` (`user_id`, `role`, `message`, `is_read`) VALUES (?, ?, ?, 0)",
            [data.targetUserId, data.targetRole || 'DISTRIBUTOR', data.message]
        );
    } catch (error) {
        console.error("Logger Error:", error.message);
        throw error; 
    }
};

module.exports = { logAndNotify };
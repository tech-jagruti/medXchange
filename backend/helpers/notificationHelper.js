const pool = require('../config/database');

const createNotification = async (distributorId, type, message) => {
    try {
        const [existing] = await pool.query(
            'SELECT id FROM notifications WHERE distributor_id = ? AND message = ? AND created_at > NOW() - INTERVAL 5 MINUTE',
            [distributorId, message]
        );
        
        if (existing.length === 0) {
            await pool.query(
                'INSERT INTO notifications (distributor_id, type, message) VALUES (?, ?, ?)',
                [distributorId, type, message]
            );
        }
    } catch (error) {
        console.error("Notification Error:", error);
    }
};

module.exports = { createNotification };









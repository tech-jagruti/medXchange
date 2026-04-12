const pool = require('../../config/database');

// List notifications with pagination
exports.getNotifications = async (req, res) => {
    const { distributor_id } = req.user; // From auth middleware
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    try {
        const [rows] = await pool.query(
            'SELECT * FROM notifications WHERE distributor_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
            [distributor_id, parseInt(limit), offset]
        );
        res.json({ page, notifications: rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Mark as read
exports.markAsRead = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = ?', [id]);
        res.json({ message: "Notification marked as read" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
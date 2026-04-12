const pool = require('../config/database');

const validateStatusTransition = async (req, res, next) => {
    const { id } = req.params;
    const { status: newStatus } = req.body;
    const { role } = req.user; 

    if (role !== 'distributor') {
        return res.status(403).json({ error: "Access denied. Only distributors can update status." });
    }

    const transitions = {
        'pending': ['confirmed', 'cancelled'],
        'confirmed': ['shipped', 'cancelled'],
        'shipped': ['delivered'],
        'delivered': [],
        'cancelled': []
    };

    try {
        const [order] = await pool.query('SELECT status FROM orders WHERE id = ?', [id]);
        if (order.length === 0) return res.status(404).json({ error: "Order not found" });

        const currentStatus = order[0].status;

        if (!transitions[currentStatus].includes(newStatus)) {
            return res.status(409).json({ 
                error: `Conflict: Cannot move from ${currentStatus} to ${newStatus}` 
            });
        }

        req.currentOrderStatus = currentStatus;
        next();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { validateStatusTransition };
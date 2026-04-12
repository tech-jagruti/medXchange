const pool = require('../config/database');

exports.checkResourceOwner = (tableName) => {
    return async (req, res, next) => {
        const resourceId = req.params.id;
        const userId = req.user.id; 

        try {
            const [profile] = await pool.query(
                'SELECT id FROM distributor_profiles WHERE user_id = ?', 
                [userId]
            );

            if (profile.length === 0) {
                return res.status(403).json({
                    success: false,
                    message: "Distributor profile not found."
                });
            }

            const actualDistId = profile[0].id; 

            const [resource] = await pool.query(
                `SELECT * FROM ${tableName} WHERE id = ? AND distributor_id = ?`,
                [resourceId, actualDistId]
            );

            if (resource.length === 0) {
                return res.status(403).json({
                    success: false,
                    message: "Access Denied: You do not own this resource.",
                    errorCode: "FORBIDDEN_RESOURCE"
                });
            }

            next();
        } catch (error) {
            console.error("RBAC Middleware Error:", error.message);
            res.status(500).json({ success: false, message: "Server security check failed." });
        }
    };
};
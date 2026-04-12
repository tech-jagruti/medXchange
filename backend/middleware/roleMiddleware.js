const authorizeDistributor = (req, res, next) => {
    if (req.user && req.user.role === 'distributor') {
        next();
    } else {
        return res.status(403).json({ 
            success: false, 
            message: "Access denied. Distributor role required." 
        });
    }
};

module.exports = { authorizeDistributor };
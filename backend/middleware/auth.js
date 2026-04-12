const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers['authorization'];
  let token;

  if (authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else {
      token = authHeader;
    }
  }

  if (!token) return res.status(403).json({ error: 'No token provided' });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid or expired token' });

    req.user = {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email,
      distributor_id: decoded.id // Use user id as distributor_id for queries
    };
    next();
  });
};

const isAdmin = (req, res, next) => {
    console.log("isAdmin Middleware - User Role:", req.user?.role);
    
    if (!req.user) return res.status(401).json({ error: "User not authenticated" });

    // FIX: Use lowercase comparison for consistency with isBuyer middleware
    const role = req.user.role?.toLowerCase();
    
    if (role === 'admin') {
        next();
    } else {
        return res.status(403).json({ message: "Access Denied: Admin Rights Only!" });
    }
};

const isAdminOrDistributor = (req, res, next) => {
  const role = req.user?.role?.toLowerCase(); 
  if (role !== 'admin' && role !== 'distributor') {
    return res.status(403).json({ error: 'Admin/Distributor only' });
  }
  next();
};

const isBuyer = (req, res, next) => {
    console.log("isBuyer Middleware - User Role:", req.user?.role); 
    
    if (!req.user) return res.status(401).json({ error: "User not authenticated" });

    // FIX: Use lowercase comparison to match database storage
    const role = req.user.role?.toLowerCase(); 
    
    if (role !== 'buyer') {
        return res.status(403).json({ error: 'Buyer only access' });
    }
    next();
};

const isDistributor = (req, res, next) => {
    console.log("isDistributor Middleware - User Role:", req.user?.role);
    
    if (!req.user) return res.status(401).json({ error: "User not authenticated" });

    // FIX: Use lowercase comparison for consistency
    const role = req.user.role?.toLowerCase();
    
    if (role !== 'distributor') {
        return res.status(403).json({ error: 'Distributor access only' });
    }
    next();
};

module.exports = { 
  verifyToken, 
  isAdmin, 
  isAdminOrDistributor, 
  isBuyer, 
  isDistributor 
};

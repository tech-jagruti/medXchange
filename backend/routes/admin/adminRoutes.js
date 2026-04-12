const express = require('express');
const router = express.Router();
const adminController = require('../../controllers/admin/adminController');
const { verifyToken, isAdmin } = require('../../middleware/auth');

router.get('/pending-distributors', verifyToken, isAdmin, adminController.getPendingDistributors);
router.post('/verify-user', verifyToken, isAdmin, adminController.verifyUser);
router.get('/stats', verifyToken, isAdmin, adminController.getDashboardStats);
router.get('/all-users', verifyToken, isAdmin, adminController.getAllUsers);
router.get('/all-products', verifyToken, isAdmin, adminController.getAllProducts);

module.exports = router;

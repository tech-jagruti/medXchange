const express = require('express');
const router = express.Router();
const reportController = require('../controllers/distributors/reportController');
const { verifyToken, isAdminOrDistributor } = require('../middleware/auth');

// Dashboard & Summary
router.get('/dashboard-summary', verifyToken, isAdminOrDistributor, reportController.getDashboardSummary);
router.get('/dashboard', verifyToken, isAdminOrDistributor, reportController.getDashboardSummary);

// Orders Management (NEW)
router.get('/orders', verifyToken, isAdminOrDistributor, reportController.getAllOrders);
router.patch('/orders/:orderId/status', verifyToken, isAdminOrDistributor, reportController.updateOrderStatus);

// Reports
router.get('/low-stock', verifyToken, isAdminOrDistributor, reportController.getLowStock);
router.get('/orders/:id/invoice', verifyToken, isAdminOrDistributor, reportController.getInvoice);
router.get('/sales', verifyToken, isAdminOrDistributor, reportController.getSalesReport);
router.get('/medicine-stats', verifyToken, isAdminOrDistributor, reportController.getMedicineStats);
router.get('/top-medicines', verifyToken, isAdminOrDistributor, reportController.getTopMedicines);
router.put('/orders/bulk-status', verifyToken, isAdminOrDistributor, reportController.updateBulkStatus);
router.get('/export-csv', verifyToken, isAdminOrDistributor, reportController.exportSalesReport);

// Notifications
router.get('/notifications', verifyToken, reportController.getNotifications);

module.exports = router;

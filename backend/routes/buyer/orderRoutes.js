const express = require('express');
const router = express.Router();
const orderController = require('../../controllers/buyer/orderController'); 
const { verifyToken, isBuyer } = require('../../middleware/auth'); 

router.get('/', verifyToken, isBuyer, orderController.getBuyerOrders);
router.get('/all', verifyToken, isBuyer, orderController.getBuyerOrders);
router.get('/addresses', verifyToken, isBuyer, orderController.getBuyerAddresses);
router.get('/dashboard-buyer', verifyToken, isBuyer, orderController.getBuyerDashboard);
router.get('/notifications', verifyToken, orderController.getNotifications);
router.post('/place', verifyToken, orderController.placeOrder);

// Parameterized routes Must come last
router.put('/cancel/:id', verifyToken, orderController.cancelOrderByBuyer);
router.get('/:id', verifyToken, isBuyer, orderController.getOrderDetails);
router.post('/:id/dispute', verifyToken, orderController.raiseDispute);
router.post('/:id/reorder', verifyToken, orderController.reorder);
router.patch('/notifications/:id/read', verifyToken, orderController.markNotificationRead);
router.get('/invoice/:id', verifyToken, isBuyer, orderController.downloadInvoice);
router.get('/:orderId/invoice', verifyToken, isBuyer, orderController.downloadInvoice);

module.exports = router;
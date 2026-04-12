const express = require('express');
const router = express.Router();
const {
  getDistributorOrders,
  getOrderDetails,
  updateOrderStatus
} = require('../../controllers/distributors/orderController');
const { verifyToken, isDistributor } = require('../../middleware/auth');

router.get('/', verifyToken, isDistributor, getDistributorOrders);
router.get('/:id', verifyToken, isDistributor, getOrderDetails);
router.put('/:id/status', verifyToken, isDistributor, updateOrderStatus);

module.exports = router;

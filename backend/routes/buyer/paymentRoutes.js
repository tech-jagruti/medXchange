const express = require('express');
const router = express.Router();
const paymentController = require('../../controllers/buyer/payments/paymentController');
const { verifyToken, isBuyer } = require('../../middleware/auth');

router.post('/pay', verifyToken, isBuyer, paymentController.initiatePayment);

module.exports = router;
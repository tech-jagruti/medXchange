const express = require('express');
const router = express.Router();
const { initiatePayment } = require('../controllers/paymentController');
const { verifyToken, isBuyer } = require('../middleware/auth');

router.post('/initiate', verifyToken, isBuyer, initiatePayment);

module.exports = router;

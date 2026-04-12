const express = require('express');
const router = express.Router();
const { addToCart, getCart, updateCartItem, removeCartItem, buyNow, clearCart } = require('../../controllers/buyer/cartController');
const { verifyToken, isBuyer } = require('../../middleware/auth');

// All routes require authentication and buyer role
router.post('/add', verifyToken, isBuyer, addToCart);
router.get('/', verifyToken, isBuyer, getCart);
router.put('/update', verifyToken, isBuyer, updateCartItem);
router.delete('/remove/:itemId', verifyToken, isBuyer, removeCartItem);
router.delete('/clear', verifyToken, isBuyer, clearCart);

// Buy Now - Direct order placement
router.post('/buy-now', verifyToken, isBuyer, buyNow);

module.exports = router;

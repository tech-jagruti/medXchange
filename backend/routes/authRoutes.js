const express = require('express');
const router = express.Router();
const { 
    register, 
    login, 
    getProfile, 
    updateProfile, 
    updateBuyerProfile,
    addBuyerAddress,
    initAdmin,
    deleteAccount
} = require('../controllers/authController');

const { verifyToken, isAdmin, isAdminOrDistributor, isBuyer } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);

// Admin initialization endpoint (use only once in development)
router.post('/init-admin', initAdmin);

// Get profile
router.get('/profile', verifyToken, getProfile);

// Update profile
router.put('/profile', verifyToken, updateProfile);
router.put('/update-profile', verifyToken, isBuyer, updateBuyerProfile);

router.post('/admin-action', verifyToken, isAdmin, (req, res) => {
  res.json({ message: 'Admin action performed' });
});

router.post('/address', verifyToken, addBuyerAddress);

// Delete account - removes all user data
router.delete('/delete-account', verifyToken, deleteAccount);

module.exports = router;

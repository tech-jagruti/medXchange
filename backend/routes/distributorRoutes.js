const express = require('express');
const router = express.Router();

const medicineController = require('../controllers/distributors/medicineController');
const profileController = require('../controllers/distributors/profileController');
const dashboardController = require('../controllers/distributors/dashboard.controller');
const orderController = require('../controllers/distributors/orderController');

const { verifyToken } = require('../middleware/auth.js');
const { isAdminOrDistributor } = require('../middleware/auth.js');

router.use(verifyToken);
router.use(isAdminOrDistributor);

// Dashboard route - uses orderController.getDashboard which has correct SQL
router.get('/dashboard', orderController.getDashboard);

// Orders routes
router.get('/orders', orderController.getDistributorOrders);
router.get('/orders/:id', orderController.getOrderDetails);
router.patch('/orders/:id/status', orderController.updateStatus);

router.post('/profile', profileController.createProfile);
router.get('/profile', profileController.getProfile);
router.put('/profile', profileController.updateProfile);

router.post('/medicines', medicineController.addMedicine);
router.get('/medicines', medicineController.getAllMedicines);
router.get('/medicines/:id', medicineController.getSingleMedicine);
router.put('/medicines/:id', medicineController.updateMedicine);
router.delete('/medicines/:id', medicineController.deleteMedicine);

module.exports = router;

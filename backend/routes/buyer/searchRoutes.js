const express = require('express');
const router = express.Router();
const { searchAllMedicines } = require('../../controllers/buyer/searchController');
const { verifyToken, isBuyer } = require('../../middleware/auth');

// GLOBAL MEDICINE SEARCH - Get all medicines from all distributors with optional search
// IMPORTANT: This route must be defined BEFORE other routes to avoid conflicts
// Endpoint: GET /api/buyer/search?search=medicine_name
router.get('/search', verifyToken, isBuyer, searchAllMedicines);

module.exports = router;

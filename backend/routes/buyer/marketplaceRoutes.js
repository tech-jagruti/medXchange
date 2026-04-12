const express = require('express');
const router = express.Router();
const { getDistributors, getDistributorProducts, getAllMedicines } = require('../../controllers/buyer/marketplaceController');
const { getBuyerAddresses } = require('../../controllers/buyer/orderController');
const { verifyToken, isBuyer } = require('../../middleware/auth');
const db = require('../../config/database');

router.get('/distributors', verifyToken, isBuyer, getDistributors);
router.get('/distributors/:distributorId/products', verifyToken, isBuyer, getDistributorProducts);
router.get('/medicines', verifyToken, isBuyer, getAllMedicines);

// Address Routes
router.get('/addresses', verifyToken, isBuyer, getBuyerAddresses);

router.post('/addresses/add', verifyToken, isBuyer, async (req, res) => {
    const userId = req.user.id;
    const { address_line, city, state, pincode, is_default } = req.body;
    let conn;
    try {
        conn = await db.getConnection();
        const [buyer] = await conn.query(
            'SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]
        );
        if (buyer.length === 0) {
            return res.status(404).json({ success: false, error: "Buyer profile not found" });
        }
        const [result] = await conn.query(
            'INSERT INTO buyer_addresses (buyer_id, address_line, city, state, pincode, is_default) VALUES (?, ?, ?, ?, ?, ?)',
            [buyer[0].id, address_line, city, state, pincode, is_default || false]
        );

        // ✅ Sync with buyer_profiles as primary address
        const fullAddress = `${address_line}, ${city}, ${state} ${pincode}`.trim();
        await conn.query(
            'UPDATE buyer_profiles SET address = ? WHERE id = ?',
            [fullAddress, buyer[0].id]
        );
        // Also update users table for consistency
        await conn.query(
            'UPDATE users SET address = ? WHERE id = (SELECT user_id FROM buyer_profiles WHERE id = ?)',
            [fullAddress, buyer[0].id]
        );
        res.json({ 
            success: true, 
            data: { id: result.insertId, address_line, city, state, pincode } 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (conn) conn.release();
    }
});

module.exports = router;
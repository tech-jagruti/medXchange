const express = require('express');
const router = express.Router();
const { sendConnectionRequest, getMyConnections } = require('../../controllers/buyer/connectionController');
const { verifyToken, isBuyer } = require('../../middleware/auth');

router.post('/request', verifyToken, isBuyer, sendConnectionRequest);
router.get('/my-connections', verifyToken, isBuyer, getMyConnections);

module.exports = router;

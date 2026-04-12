const express = require('express');
const router = express.Router();
const {
  getConnectionRequests,
  getConnectedBuyers,
  acceptRequest,
  rejectRequest,
  removeConnection
} = require('../../controllers/distributors/connectionController');
const { verifyToken, isDistributor } = require('../../middleware/auth');

router.get('/buyers', verifyToken, isDistributor, getConnectedBuyers);
router.get('/requests', verifyToken, isDistributor, getConnectionRequests);
router.put('/requests/:id/accept', verifyToken, isDistributor, acceptRequest);
router.put('/requests/:id/reject', verifyToken, isDistributor, rejectRequest);
router.delete('/buyers/:id', verifyToken, isDistributor, removeConnection);

module.exports = router;

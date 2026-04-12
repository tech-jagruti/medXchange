const db = require('../../config/database');
const { logAndNotify } = require('../../helpers/logger');

exports.getConnectionRequests = async (req, res) => {
  const userId = req.user.id;
  try {
    const [distributor] = await db.query(
      'SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]
    );
    if (!distributor.length) return res.status(404).json({ error: "Distributor not found" });
    const distributorId = distributor[0].id;

    const [requests] = await db.query(`
      SELECT 
        cr.id, cr.status, cr.created_at,
        bp.id as buyer_profile_id,
        bp.shop_name, bp.phone_number as phone,
        bp.city, bp.state,
        u.full_name as buyer_name, u.email
      FROM connection_requests cr
      JOIN buyer_profiles bp ON cr.buyer_id = bp.id
      JOIN users u ON bp.user_id = u.id
      WHERE cr.distributor_id = ?
      ORDER BY cr.created_at DESC
    `, [distributorId]);

    res.json({ success: true, data: requests });
  } catch (error) {
    console.error("getConnectionRequests error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getConnectedBuyers = async (req, res) => {
  const userId = req.user.id;
  try {
    const [distributor] = await db.query(
      'SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]
    );
    if (!distributor.length) return res.status(404).json({ error: "Distributor not found" });
    const distributorId = distributor[0].id;

    const [buyers] = await db.query(`
      SELECT 
        cr.id as connection_id, cr.created_at as connected_since,
        bp.id as buyer_profile_id,
        bp.shop_name, bp.phone_number as phone,
        bp.city, bp.state,
        CONCAT_WS(', ', bp.city, bp.state) as address,
        u.full_name as buyer_name, u.email
      FROM connection_requests cr
      JOIN buyer_profiles bp ON cr.buyer_id = bp.id
      JOIN users u ON bp.user_id = u.id
      WHERE cr.distributor_id = ? AND cr.status = 'accepted'
      ORDER BY cr.created_at DESC
    `, [distributorId]);

    res.json({ success: true, data: buyers });
  } catch (error) {
    console.error("getConnectedBuyers error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.acceptRequest = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  try {
    const [distributor] = await db.query(
      'SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]
    );
    const distributorId = distributor[0].id;

    await db.query(
      'UPDATE connection_requests SET status = "accepted" WHERE id = ? AND distributor_id = ?',
      [id, distributorId]
    );
    res.json({ success: true, message: "Request accepted!" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.rejectRequest = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  try {
    const [distributor] = await db.query(
      'SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]
    );
    const distributorId = distributor[0].id;

    await db.query(
      'UPDATE connection_requests SET status = "rejected" WHERE id = ? AND distributor_id = ?',
      [id, distributorId]
    );
    res.json({ success: true, message: "Request rejected." });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.removeConnection = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  try {
    const [distributor] = await db.query(
      'SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]
    );
    const distributorId = distributor[0].id;

    await db.query(
      'DELETE FROM connection_requests WHERE id = ? AND distributor_id = ?',
      [id, distributorId]
    );
    res.json({ success: true, message: "Buyer removed successfully." });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
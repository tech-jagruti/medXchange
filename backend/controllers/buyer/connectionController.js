const db = require('../../config/database');

exports.sendConnectionRequest = async (req, res) => {
  const { distributor_id } = req.body;
  const userId = req.user.id;
  try {
    const [buyer] = await db.query(
      'SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]
    );
    if (!buyer.length) return res.status(404).json({ error: "Buyer profile not found" });
    const buyerId = buyer[0].id;

    const [existing] = await db.query(
      'SELECT id, status FROM connection_requests WHERE buyer_id = ? AND distributor_id = ?',
      [buyerId, distributor_id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ success: false, error: `Request already ${existing[0].status}` });
    }

    await db.query(
      'INSERT INTO connection_requests (buyer_id, distributor_id, status) VALUES (?, ?, "pending")',
      [buyerId, distributor_id]
    );
    res.json({ success: true, message: "Connection request sent!" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getMyConnections = async (req, res) => {
  const userId = req.user.id;
  try {
    const [buyer] = await db.query(
      'SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]
    );
    if (!buyer.length) return res.status(404).json({ error: "Buyer not found" });
    const buyerId = buyer[0].id;

    const [connections] = await db.query(`
      SELECT 
        cr.id, cr.status, cr.created_at,
        dp.id as distributor_profile_id,
        dp.company_name, dp.phone, dp.address,
        u.full_name as distributor_name
      FROM connection_requests cr
      JOIN distributor_profiles dp ON cr.distributor_id = dp.id
      JOIN users u ON dp.user_id = u.id
      WHERE cr.buyer_id = ?
      ORDER BY cr.created_at DESC
    `, [buyerId]);

    res.json({ success: true, data: connections });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
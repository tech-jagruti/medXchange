const pool = require('../../config/database');

const profileController = {
    // Create new profile
    createProfile: async (req, res) => {
        const { company_name, license_number, gst_number, phone, address } = req.body;
        const userId = req.user.id;
        try {
            const [existing] = await pool.query('SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]);
            if (existing.length > 0) return res.status(400).json({ message: "Profile already exists." });

            const [result] = await pool.query(
                `INSERT INTO distributor_profiles (user_id, company_name, license_number, gst_number, phone, address) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [userId, company_name, license_number, gst_number, phone, address]
            );
            res.status(201).json({ message: "Profile created", profileId: result.insertId });
        } catch (error) {
            console.error("Create Profile Error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    },

    // Get profile with user details
    getProfile: async (req, res) => {
        try {
            // Get distributor profile
            const [profile] = await pool.query(
                'SELECT * FROM distributor_profiles WHERE user_id = ?', 
                [req.user.id]
            );
            
            if (profile.length === 0) {
                return res.status(404).json({ message: "Profile not found" });
            }

            // Also get user info (full_name, email)
            const [user] = await pool.query(
                'SELECT full_name, email FROM users WHERE id = ?',
                [req.user.id]
            );

            // Combine both results
            const profileData = {
                ...profile[0],
                full_name: user[0]?.full_name || '',
                email: user[0]?.email || ''
            };

            res.json(profileData);
        } catch (error) {
            console.error("Get Profile Error:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    },

    // Update profile - handles both user table and distributor_profiles table
    updateProfile: async (req, res) => {
        const { 
            full_name,      // from users table
            phone,          // both tables
            company_name,   // from distributor_profiles
            gst_number,     // from distributor_profiles
            license_number, // from distributor_profiles
            address         // from distributor_profiles
        } = req.body;
        
        const userId = req.user.id;
        
        try {
            // 1. Update users table for full_name
            if (full_name) {
                await pool.query(
                    'UPDATE users SET full_name = ? WHERE id = ?',
                    [full_name, userId]
                );
            }

            // 2. Check if distributor profile exists
            const [existing] = await pool.query(
                'SELECT id FROM distributor_profiles WHERE user_id = ?',
                [userId]
            );

            if (existing.length > 0) {
                // Update existing profile
                await pool.query(
                    `UPDATE distributor_profiles 
                     SET company_name = COALESCE(?, company_name),
                         phone = COALESCE(?, phone),
                         gst_number = COALESCE(?, gst_number),
                         license_number = COALESCE(?, license_number),
                         address = COALESCE(?, address)
                     WHERE user_id = ?`,
                    [company_name, phone, gst_number, license_number, address, userId]
                );
            } else {
                // Create new profile if doesn't exist
                await pool.query(
                    `INSERT INTO distributor_profiles (user_id, company_name, phone, gst_number, license_number, address) 
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [userId, company_name || 'My Shop', phone, gst_number, license_number, address]
                );
            }

            // 3. Fetch updated profile to return
            const [profile] = await pool.query(
                'SELECT * FROM distributor_profiles WHERE user_id = ?',
                [userId]
            );

            const [user] = await pool.query(
                'SELECT full_name, email FROM users WHERE id = ?',
                [userId]
            );

            res.json({
                success: true,
                message: "Profile updated successfully",
                ...profile[0],
                full_name: user[0]?.full_name || full_name || '',
                email: user[0]?.email || ''
            });
        } catch (error) {
            console.error("Update Profile Error:", error);
            res.status(500).json({ 
                success: false,
                message: "Internal server error",
                error: error.message 
            });
        }
    },

    // Alternative endpoint - update distributor profile specifically
    updateDistributorProfile: async (req, res) => {
        const { company_name, license_number, gst_number, phone, address } = req.body;
        const userId = req.user.id;

        try {
            // Check if profile exists
            const [existing] = await pool.query(
                'SELECT id FROM distributor_profiles WHERE user_id = ?',
                [userId]
            );

            if (existing.length > 0) {
                // Update
                await pool.query(
                    `UPDATE distributor_profiles 
                     SET company_name = COALESCE(?, company_name),
                         license_number = COALESCE(?, license_number),
                         gst_number = COALESCE(?, gst_number),
                         phone = COALESCE(?, phone),
                         address = COALESCE(?, address)
                     WHERE user_id = ?`,
                    [company_name, license_number, gst_number, phone, address, userId]
                );
            } else {
                // Create new
                await pool.query(
                    `INSERT INTO distributor_profiles (user_id, company_name, license_number, gst_number, phone, address) 
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [userId, company_name, license_number, gst_number, phone, address]
                );
            }

            res.json({ 
                success: true,
                message: "Distributor profile updated successfully" 
            });
        } catch (error) {
            console.error("Update Distributor Profile Error:", error);
            res.status(500).json({ 
                success: false,
                message: "Internal server error" 
            });
        }
    }
};

module.exports = profileController;


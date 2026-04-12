const pool = require('../../config/database');
const { createNotification } = require('../../helpers/notificationHelper'); 
const { logAction } = require('../../utiles/logger'); 
const fs = require('fs');
const csv = require('csv-parser');
const medicineController = {
    // 1. Add Medicine
    addMedicine: async (req, res) => {
        try {
            const { name, brand, manufacturer, category, batch_number, expiry_date, price, stock_quantity, low_stock_threshold } = req.body;
            
            // req.file comes from multer in medicineRoutes.js
            // Important: Use only the FILENAME or a relative path consistent with static serving
            const imagePath = req.file ? req.file.filename : null;
            
            const loggedInUserId = req.user.id;
            const [profile] = await pool.query(
                'SELECT id FROM distributor_profiles WHERE user_id = ?', 
                [loggedInUserId]
            );

            if (profile.length === 0) {
                return res.status(403).json({ 
                    success: false,
                    message: `Distributor profile not found for user ID ${loggedInUserId}.` 
                });
            }

            const distId = profile[0].id;
            console.log(`Add Medicine Debug: User ${loggedInUserId} -> Profile ${distId}. Data:`, { name, brand, price, stock_quantity, image: imagePath });

            // Ensure price and stock are numbers
            const numPrice = parseFloat(price);
            const numStock = parseInt(stock_quantity);
            const numThreshold = parseInt(low_stock_threshold) || 10;

            const [result] = await pool.query(
                `INSERT INTO medicines (distributor_id, name, brand, manufacturer, category, batch_number, expiry_date, price, stock_quantity, low_stock_threshold, image) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [distId, name, brand, manufacturer || null, category || 'General', batch_number, expiry_date, numPrice, numStock, numThreshold, imagePath]
            );

            if (result.affectedRows > 0) {
                console.log(`✅ Success: Medicine inserted with ID ${result.insertId}`);
                return res.status(201).json({ 
                    success: true, 
                    message: "Medicine added successfully!", 
                    id: result.insertId 
                });
            } else {
                throw new Error("Failed to insert medicine into database.");
            }
        } catch (error) {
            console.error("❌ Add Medicine Error:", error);
            res.status(500).json({ 
                success: false, 
                message: "Internal server error", 
                error: error.message 
            });
        }
    },

    // 2. Get All Medicines
    getAllMedicines: async (req, res) => {
        try {
            const [medicines] = await pool.query(
                `SELECT m.* FROM medicines m 
                 JOIN distributor_profiles dp ON m.distributor_id = dp.id 
                 WHERE dp.user_id = ?`, [req.user.id]
            );
            console.log(`Get Medicines: User ${req.user.id} -> Count ${medicines.length}`);
            
            res.json(medicines);
        } catch (error) {
            res.status(500).json({ success: false, message: "Internal server error", error: error.message });
        }
    },

    // 3. Get Single Medicine
    getSingleMedicine: async (req, res) => {
        try {
            const medicineId = req.params.id;
            const userId = req.user.id;

            const [profile] = await pool.query(
                'SELECT id FROM distributor_profiles WHERE user_id = ?', 
                [userId]
            );

            if (profile.length === 0) {
                return res.status(403).json({ success: false, message: "Distributor profile not found" });
            }

            const distId = profile[0].id;

            const [medicine] = await pool.query(
                'SELECT * FROM medicines WHERE id = ? AND distributor_id = ?', 
                [medicineId, distId]
            );

            if (medicine.length === 0) {
                return res.status(404).json({ success: false, message: "Medicine not found or access denied" });
            }

            res.json(medicine[0]);
        } catch (error) {
            console.error("Get Single Medicine Error:", error);
            res.status(500).json({ success: false, message: "Internal server error", error: error.message });
        }
    },
    // 4. Update Medicine
    updateMedicine: async (req, res) => {
        try {
            const { name, brand, manufacturer, category, expiry_date, price, stock_quantity, low_stock_threshold } = req.body;
            const medicineId = req.params.id;
            const userId = req.user.id;

            const [profile] = await pool.query('SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]);
            if (profile.length === 0) return res.status(403).json({ success: false, message: "Profile not found" });
            const distId = profile[0].id;

            const [oldData] = await pool.query('SELECT * FROM medicines WHERE id = ? AND distributor_id = ?', [medicineId, distId]);
            if (oldData.length === 0) return res.status(403).json({ success: false, message: "Access denied" });

            let imagePath = oldData[0].image;
            if (req.file) {
                imagePath = req.file.filename;
            }

            const [result] = await pool.query(
                `UPDATE medicines SET name = ?, brand = ?, manufacturer = ?, category = ?, expiry_date = ?, price = ?, stock_quantity = ?, low_stock_threshold = ?, image = ? 
                 WHERE id = ? AND distributor_id = ?`,
                [
                    name || oldData[0].name, 
                    brand || oldData[0].brand,
                    manufacturer !== undefined ? manufacturer : oldData[0].manufacturer,
                    category || oldData[0].category,
                    expiry_date || oldData[0].expiry_date,
                    price !== undefined ? parseFloat(price) : oldData[0].price, 
                    stock_quantity !== undefined ? parseInt(stock_quantity) : oldData[0].stock_quantity, 
                    low_stock_threshold !== undefined ? parseInt(low_stock_threshold) : oldData[0].low_stock_threshold, 
                    imagePath,
                    medicineId, 
                    distId
                ]
            );

            await logAction(distId, 'UPDATE_INVENTORY', 'medicines', medicineId, oldData[0], req.body);
            res.json({ success: true, message: "Medicine updated successfully" });
        } catch (error) {
            console.error("Update Medicine Error:", error);
            res.status(500).json({ success: false, message: "Internal server error", error: error.message });
        }
    },

    // 5. Delete Medicine
    deleteMedicine: async (req, res) => {
        try {
            const [profile] = await pool.query('SELECT id FROM distributor_profiles WHERE user_id = ?', [req.user.id]);
            if (profile.length === 0) return res.status(403).json({ message: "Profile not found" });
            const distId = profile[0].id;
            
            const [oldData] = await pool.query('SELECT * FROM medicines WHERE id = ? AND distributor_id = ?', [req.params.id, distId]);
            if (oldData.length === 0) return res.status(403).json({ message: "Unauthorized or medicine not found" });

            await pool.query('DELETE FROM medicines WHERE id = ? AND distributor_id = ?', [req.params.id, distId]);
            
            // Optional: delete image file from server if it exists
            if (oldData[0].image) {
                const fs = require('fs');
                const path = require('path');
                const imgPath = path.join(__dirname, '..', '..', 'uploads', 'medicines', oldData[0].image);
                if (fs.existsSync(imgPath)) {
                    fs.unlinkSync(imgPath);
                }
            }

            await logAction(distId, 'DELETE_MEDICINE', 'medicines', req.params.id, oldData[0], null);
            res.json({ success: true, message: "Medicine removed successfully" });
        } catch (error) {
            console.error("Delete Medicine Error:", error);
            if (error.code === 'ER_ROW_IS_REFERENCED' || error.errno === 1451) {
                return res.status(400).json({ 
                    success: false, 
                    message: "Cannot delete this medicine because it is linked to existing orders or items in customer carts. Consider updating its stock to 0 instead." 
                });
            }
            res.status(500).json({ success: false, message: "Internal server error", error: error.message });
        }
    },

    // 6. Update Threshold
    updateThreshold: async (req, res) => {
        const { id } = req.params; 
        const { threshold } = req.body;
        try {
            const [profile] = await pool.query('SELECT id FROM distributor_profiles WHERE user_id = ?', [req.user.id]);
            if (profile.length === 0) return res.status(403).json({ message: "Profile not found" });
            const distId = profile[0].id;

            // Check ownership
            const [med] = await pool.query('SELECT id FROM medicines WHERE id = ? AND distributor_id = ?', [id, distId]);
            if (med.length === 0) return res.status(403).json({ message: "Unauthorized threshold update" });

            await pool.query(
                `UPDATE medicines SET low_stock_threshold = ? WHERE id = ? AND distributor_id = ?`,
                [threshold, id, distId]
            );

            await logAction(distId, 'UPDATE_THRESHOLD', 'medicines', id, null, { threshold });
            res.json({ success: true, message: `Low-stock threshold updated to ${threshold}` });
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    },

    bulkUploadMedicines: async (req, res) => {
        const userId = req.user.id;
        const results = [];
        let conn;

        if (!req.file) {
            return res.status(400).json({ success: false, error: "Please upload a CSV file" });
        }

        try {
            conn = await pool.getConnection();
            const [dist] = await conn.query('SELECT id FROM distributor_profiles WHERE user_id = ?', [userId]);
            if (dist.length === 0) {
                return res.status(403).json({ success: false, error: "Distributor profile not found" });
            }
            const distId = dist[0].id;

            // 1. File read karna with Header Cleaning
            const parseCSV = () => {
                return new Promise((resolve, reject) => {
                    fs.createReadStream(req.file.path)
                        .pipe(csv({
                            mapHeaders: ({ header }) => header.trim().toLowerCase()
                        }))
                        .on('data', (data) => results.push(data))
                        .on('error', (err) => reject(err))
                        .on('end', () => resolve());
                });
            };

            await parseCSV();

            // 2. Database Insert
            await conn.beginTransaction();

            try {
                for (let row of results) {
                    const getVal = (keys) => {
                        for (let k of keys) {
                            if (row[k]) return row[k];
                        }
                        return null;
                    };

                    const mName = getVal(["name", "medicine", "medicine name", "product", "item"]);
                    if (!mName) continue;

                    const mBrand = getVal(["brand", "company", "make"]) || "";
                    const mManufacturer = getVal(["manufacturer", "mfr", "producer"]) || "";
                    const mCategory = getVal(["category", "type", "group"]) || "General";
                    const mBatch = getVal(["batch", "batch_number", "batch no", "batchno"]) || "";
                    
                    let rawPrice = getVal(["price", "mrp", "unit price", "rate"]) || "0";
                    let cleanPrice = parseFloat(String(rawPrice).replace(/[^0-9.]/g, '')) || 0;

                    let rawStock = getVal(["stock", "quantity", "qty", "units"]) || "0";
                    let cleanStock = parseInt(String(rawStock).replace(/[^0-9]/g, '')) || 0;

                    let rawDate = getVal(["expiry", "expiry date", "exp", "expiry_date"]);
                    let formattedDate = null;
                    if (rawDate) {
                        // Basic date conversion attempt
                        if (rawDate.includes('-')) {
                            const parts = rawDate.split('-');
                            if (parts[0].length === 2) {
                                formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
                            } else {
                                formattedDate = rawDate;
                            }
                        } else if (rawDate.includes('/')) {
                             const parts = rawDate.split('/');
                             if (parts[0].length === 2) {
                                 formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
                             } else {
                                 formattedDate = rawDate;
                             }
                        } else {
                            formattedDate = rawDate;
                        }
                    }

                    await conn.query(
                        `INSERT INTO medicines (distributor_id, name, brand, manufacturer, category, batch_number, price, stock_quantity, expiry_date, image) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
                        [distId, mName, mBrand, mManufacturer, mCategory, mBatch, cleanPrice, cleanStock, formattedDate]
                    );
                }

                await conn.commit();
                if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
                res.json({ success: true, message: `${results.length} Medicines added successfully!` });

            } catch (dbError) {
                await conn.rollback();
                if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
                throw dbError;
            }

        } catch (error) {
            console.error("Bulk Upload Error:", error.message);
            res.status(500).json({ success: false, error: error.message });
        } finally {
            if (conn) conn.release();
        }
    }
};


module.exports = medicineController;
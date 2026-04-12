const db = require('../../config/database');

// 1. Saare Distributors fetch karne ke liye (Marketplace Page)
exports.getDistributors = async (req, res) => {
    try {
        const query = `
            SELECT 
                d.id,
                d.company_name, 
                d.address 
            FROM distributor_profiles d
            JOIN users u ON d.user_id = u.id 
            WHERE u.role = 'distributor'`;
        
        const [distributors] = await db.query(query);
        res.json({ success: true, data: distributors });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 2. Specific Distributor ki Medicines fetch karne ke liye (Products Page)
exports.getDistributorProducts = async (req, res) => {
    const { distributorId } = req.params;
    
    console.log("=== BACKEND DEBUG ===");
    console.log("Distributor ID received:", distributorId);
    console.log("User from token:", req.user);
    console.log("===================");
    
    try {
        // Ensure distributorId is used as the profile ID
        const query = `
            SELECT 
                id, 
                name, 
                price, 
                stock_quantity, 
                expiry_date,
                brand,
                manufacturer,
                category,
                image,
                batch_number,
                distributor_id
            FROM medicines 
            WHERE distributor_id = ? AND stock_quantity > 0
        `;

        const [products] = await db.query(query, [distributorId]);
        
        console.log("Query result:", products);
        
        if (!products || products.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: "No medicines found for this distributor" 
            });
        }
        
        res.json({ 
            success: true, 
            data: products 
        });
    } catch (error) {
        console.error("Products Fetch Error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Internal Server Error", 
            error: error.message 
        });
    }
};

// 3. Get ALL Medicines from ALL Distributors (Medicines Page)
exports.getBuyerMedicines = async (req, res) => {
    try {
        console.log("Fetching medicines...");

        const { search, company, category } = req.query;

        // Base query with correct JOIN - now includes distributor_id
        let query = `
            SELECT 
                m.id,
                m.name,
                m.price,
                m.stock_quantity,
                m.expiry_date,
                m.brand,
                m.manufacturer,
                m.category,
                m.image,
                m.batch_number,
                m.distributor_id,
                d.company_name AS distributor_name
            FROM medicines m
            JOIN distributor_profiles d ON m.distributor_id = d.id
            WHERE m.stock_quantity > 0
        `;

        const params = [];

        // If search exists, filter by medicine name
        if (search) {
            query += ` AND (m.name LIKE ? OR m.manufacturer LIKE ?)`;
            params.push(`%${search}%`, `%${search}%`);
        }

        // If company filter exists, add brand filter
        if (company) {
            query += ` AND m.brand = ?`;
            params.push(company);
        }

        // If category filter exists
        if (category) {
            query += ` AND m.category = ?`;
            params.push(category);
        }

        const [medicines] = await db.query(query, params);

        console.log("Medicines fetched:", medicines.length);

        return res.status(200).json({
            success: true,
            data: medicines
        });

    } catch (error) {
        console.error("Medicines API Error:", error.message);
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// Alias for backward compatibility
exports.getAllMedicines = exports.getBuyerMedicines;

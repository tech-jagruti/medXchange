const db = require('../../config/database');

// GLOBAL MEDICINE SEARCH - Search ALL medicines from ALL distributors
exports.searchAllMedicines = async (req, res) => {
    try {
        console.log("Search Query:", req.query.search);
        
        const search = req.query.search || "";
        const searchTerm = `%${search}%`;

        console.log("Global Search - Search term:", searchTerm);

        // Join with users table directly and filter by role = 'distributor'
        const query = `
            SELECT 
                m.id,
                m.name,
                m.price,
                m.stock_quantity,
                m.expiry_date,
                m.brand,
                m.manufacturer,
                m.category,
                m.description,
                m.distributor_id,
                u.full_name AS distributor_name
            FROM medicines m
            JOIN users u ON m.distributor_id = u.id
            WHERE m.stock_quantity > 0
            AND u.role = 'distributor'
            AND m.name LIKE ?
            ORDER BY m.name ASC
            LIMIT 50
        `;

        const [medicines] = await db.query(query, [searchTerm]);

        console.log("Global Search - Results found:", medicines.length);

        res.json({ 
            success: true, 
            data: medicines,
            count: medicines.length 
        });
    } catch (error) {
        console.error("Global Search Error:", error);
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

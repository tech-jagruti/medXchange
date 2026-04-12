const db = require('../../config/database');

// 1. Add to Cart
exports.addToCart = async (req, res) => {
    const { product_id, quantity } = req.body;
    
    console.log("=== ADD TO CART DEBUG ===");
    console.log("User from token:", req.user);
    console.log("Product ID:", product_id);
    console.log("Quantity:", quantity);
    console.log("=========================");
    
    const userId = req.user.id;
    let conn;

    try {
        if (!product_id) {
            throw new Error("Product ID is required");
        }
        
        if (!quantity || quantity < 1) {
            throw new Error("Quantity must be at least 1");
        }

        conn = await db.getConnection();
        await conn.beginTransaction();

        // Get Buyer Profile ID
        const [buyer] = await conn.query('SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]);
        console.log("Buyer profile:", buyer);
        
        if (!buyer.length) {
            throw new Error("Buyer profile not found. Please complete your profile.");
        }
        const buyerId = buyer[0].id;

        // Get Product info (Price and Distributor ID)
        const [product] = await conn.query(
            'SELECT distributor_id, price, stock_quantity, name FROM medicines WHERE id = ?', 
            [product_id]
        );
        
        console.log("Product info:", product);
        
        if (product.length === 0) {
            throw new Error("Product not found");
        }
        
        if (product[0].stock_quantity < quantity) {
            throw new Error(`Insufficient stock. Available: ${product[0].stock_quantity}`);
        }

        const distributorId = product[0].distributor_id;
        const priceAtAddition = product[0].price;
        const productName = product[0].name;

        // Check for active cart
        let [cart] = await conn.query(
            'SELECT id, distributor_id FROM buyer_carts WHERE buyer_id = ? AND status = "active"', 
            [buyerId]
        );

        let cartId;
        if (cart.length > 0) {
            // Same distributor rule check
            if (cart[0].distributor_id !== distributorId) {
                throw new Error("Cannot add products from a different distributor. Please checkout or clear your current cart.");
            }
            cartId = cart[0].id;
            console.log("Using existing cart:", cartId);
        } else {
            // Create new cart with distributor_id
            const [newCart] = await conn.query(
                'INSERT INTO buyer_carts (buyer_id, distributor_id, status) VALUES (?, ?, "active")', 
                [buyerId, distributorId]
            );
            cartId = newCart.insertId;
            console.log("Created new cart:", cartId);
        }

        // Insert or update cart item
        await conn.query(
            `INSERT INTO buyer_cart_items (cart_id, product_id, quantity, price_snapshot) 
             VALUES (?, ?, ?, ?) 
             ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
            [cartId, product_id, quantity, priceAtAddition]
        );

        await conn.commit();
        
        console.log("Item added successfully:", productName);
        
        res.json({ 
            success: true, 
            message: `${productName} added to cart!`
        });
        
    } catch (error) {
        console.error("Add to Cart Error:", error.message);
        if (conn) await conn.rollback();
        res.status(400).json({ 
            success: false,
            error: error.message 
        });
    } finally {
        if (conn) conn.release();
    }
};

// 2. Get Cart - Enhanced with batch_number, expiry_date, brand
exports.getCart = async (req, res) => {
    try {
        const userId = req.user.id;
        console.log("=== GET CART DEBUG ===");
        console.log("User ID:", userId);
        console.log("======================");

        const query = `
            SELECT 
                c.id as cart_id, 
                dp.company_name as distributor_name,
                dp.id as distributor_id,
                ci.id as item_id, 
                m.name as medicine_name, 
                m.id as medicine_id,
                m.brand as brand,
                m.batch_number as batch_number,
                m.expiry_date as expiry_date,
                ci.quantity, 
                ci.price_snapshot as price,
                m.stock_quantity as available_stock,
                (ci.quantity * ci.price_snapshot) as subtotal
            FROM buyer_carts c
            JOIN buyer_profiles bp ON c.buyer_id = bp.id
            JOIN buyer_cart_items ci ON c.id = ci.cart_id
            JOIN medicines m ON ci.product_id = m.id
            JOIN distributor_profiles dp ON c.distributor_id = dp.id
            WHERE bp.user_id = ? AND c.status = 'active'
        `;

        const [cart] = await db.query(query, [userId]);
        
        console.log("Cart items found:", cart.length);
        
        // Calculate totals
        const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
        const gst = subtotal * 0.12; // 12% GST
        const total = subtotal + gst;

        res.json({ 
            success: true, 
            data: cart,
            totals: {
                subtotal: Number(subtotal.toFixed(2)),
                gst: Number(gst.toFixed(2)),
                total: Number(total.toFixed(2))
            }
        });
    } catch (error) {
        console.error("Cart Fetch Error:", error);
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
};

// 3. Update Cart Item
exports.updateCartItem = async (req, res) => {
    const { item_id, quantity } = req.body;
    
    console.log("=== UPDATE CART DEBUG ===");
    console.log("Item ID:", item_id);
    console.log("Quantity:", quantity);
    
    try {
        if (!item_id) throw new Error("Item ID is required");
        if (!quantity || quantity < 1) throw new Error("Quantity must be at least 1");
        
        // Check stock availability
        const [item] = await db.query(
            'SELECT ci.quantity, m.stock_quantity, m.name FROM buyer_cart_items ci JOIN medicines m ON ci.product_id = m.id WHERE ci.id = ?',
            [item_id]
        );
        
        if (!item.length) throw new Error("Cart item not found");
        
        const stockDiff = quantity - item[0].quantity;
        if (stockDiff > item[0].stock_quantity) {
            throw new Error(`Insufficient stock. Available: ${item[0].stock_quantity}`);
        }
        
        await db.query('UPDATE buyer_cart_items SET quantity = ? WHERE id = ?', [quantity, item_id]);
        
        res.json({ success: true, message: "Cart updated successfully" });
    } catch (error) {
        console.error("Update Cart Error:", error);
        res.status(400).json({ 
            success: false,
            error: error.message 
        });
    }
};

// 4. Remove Cart Item
exports.removeCartItem = async (req, res) => {
    const { itemId } = req.params;
    
    console.log("=== REMOVE CART DEBUG ===");
    console.log("Item ID to remove:", itemId);
    
    let conn;
    try {
        if (!itemId) throw new Error("Item ID is required");
        
        conn = await db.getConnection();
        await conn.beginTransaction();

        const [result] = await conn.query('DELETE FROM buyer_cart_items WHERE id = ?', [itemId]);
        
        if (result.affectedRows === 0) {
            throw new Error("Item not found in cart");
        }
        
        await conn.commit();
        
        console.log("Item removed successfully");
        
        res.json({ 
            success: true, 
            message: "Item removed from cart" 
        });
    } catch (error) {
        console.error("Remove Cart Error:", error);
        if (conn) await conn.rollback();
        res.status(400).json({ 
            success: false,
            error: error.message 
        });
    } finally {
        if (conn) conn.release();
    }
};

// 5. Buy Now - Direct order from medicine page
exports.buyNow = async (req, res) => {
    const { product_id, quantity, address_id } = req.body;
    const userId = req.user.id;
    
    console.log("=== BUY NOW DEBUG ===");
    console.log("User ID:", userId);
    console.log("Product ID:", product_id);
    console.log("Quantity:", quantity);
    console.log("Address ID:", address_id);
    
    let conn;
    
    try {
        if (!product_id) throw new Error("Product ID is required");
        if (!quantity || quantity < 1) throw new Error("Quantity must be at least 1");

        conn = await db.getConnection();
        await conn.beginTransaction();

        // Get Buyer Profile
        const [buyer] = await conn.query('SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]);
        if (!buyer.length) throw new Error("Buyer profile not found");
        const buyerId = buyer[0].id;

        // Get Product info
        const [product] = await conn.query(
            'SELECT id, distributor_id, price, stock_quantity, name FROM medicines WHERE id = ?', 
            [product_id]
        );
        
        if (product.length === 0) throw new Error("Product not found");
        
        const productData = product[0];
        
        if (productData.stock_quantity < quantity) {
            throw new Error(`Insufficient stock. Available: ${productData.stock_quantity}`);
        }

        const subtotal = productData.price * quantity;
        const gst = subtotal * 0.12; // 12% GST
        const total = subtotal + gst;
        
        // Create order number
        const orderNumber = `ORD-${Date.now()}-${buyerId}`;

        // Insert order
        const [orderResult] = await conn.query(
            `INSERT INTO buyer_orders 
             (order_number, buyer_id, distributor_id, address_id, subtotal, gst_amount, total_amount, status, payment_method) 
             VALUES (?, ?, ?, ?, ?, ?, ?, 'placed', 'COD')`,
            [orderNumber, buyerId, productData.distributor_id, address_id || null, subtotal, gst, total]
        );
        
        const orderId = orderResult.insertId;

        // Insert order item
        await conn.query(
            `INSERT INTO buyer_order_items (order_id, product_id, quantity, price, total) 
             VALUES (?, ?, ?, ?, ?)`,
            [orderId, product_id, quantity, productData.price, subtotal]
        );

        // Deduct stock
        await conn.query(
            'UPDATE medicines SET stock_quantity = stock_quantity - ? WHERE id = ?',
            [quantity, product_id]
        );

        await conn.commit();
        
        console.log("Buy Now successful - Order:", orderNumber);
        
        res.json({ 
            success: true, 
            message: "Order placed successfully!",
            order_number: orderNumber,
            order_id: orderId,
            total: total.toFixed(2)
        });
        
    } catch (error) {
        console.error("Buy Now Error:", error);
        if (conn) await conn.rollback();
        res.status(400).json({ 
            success: false,
            error: error.message 
        });
    } finally {
        if (conn) conn.release();
    }
};

// 6. Clear Cart
exports.clearCart = async (req, res) => {
    const userId = req.user.id;
    let conn;
    try {
        conn = await db.getConnection();
        await conn.beginTransaction();

        // Get Buyer Profile
        const [buyer] = await conn.query('SELECT id FROM buyer_profiles WHERE user_id = ?', [userId]);
        if (!buyer.length) throw new Error("Buyer profile not found");
        const buyerId = buyer[0].id;

        // Find active cart
        const [cart] = await conn.query(
            'SELECT id FROM buyer_carts WHERE buyer_id = ? AND status = "active"', 
            [buyerId]
        );

        if (cart.length > 0) {
            const cartId = cart[0].id;
            // Delete items
            await conn.query('DELETE FROM buyer_cart_items WHERE cart_id = ?', [cartId]);
            // Delete cart
            await conn.query('DELETE FROM buyer_carts WHERE id = ?', [cartId]);
        }

        await conn.commit();
        res.json({ success: true, message: "Cart cleared successfully" });
    } catch (error) {
        if (conn) await conn.rollback();
        console.error("Clear Cart Error:", error);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (conn) conn.release();
    }
};

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../api/axiosConfig';
import { useToast } from '../hooks/useToast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);
    const [cartTotal, setCartTotal] = useState(0);
    const [cartSubtotal, setCartSubtotal] = useState(0);
    const [cartGST, setCartGST] = useState(0);
    const [loading, setLoading] = useState(false);
    
    // Cart count computed directly from cart items
    const cartCount = cart.length;
    
    // Multi-distributor tracking
    const [currentDistributor, setCurrentDistributor] = useState(null);
    const [currentDistributorName, setCurrentDistributorName] = useState('');
    const [showDistributorModal, setShowDistributorModal] = useState(false);
    const [pendingItem, setPendingItem] = useState(null);
    const toast = useToast();

    // Initialize cart from localStorage on mount
    useEffect(() => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            try {
                const parsedCart = JSON.parse(savedCart);
                setCart(parsedCart);
            } catch (e) {
                localStorage.removeItem('cart');
            }
        }
    }, []);

    // Sync cart to localStorage whenever it changes
    useEffect(() => {
        if (cart.length > 0) {
            localStorage.setItem('cart', JSON.stringify(cart));
        } else {
            localStorage.removeItem('cart');
        }
    }, [cart]);

    const fetchCart = useCallback(async () => {
        try {
            const res = await API.get('/buyer/cart');
            const cartData = res.data.data || res.data || [];
            setCart(cartData);
            
            // Extract distributor info from first item
            if (cartData.length > 0) {
                setCurrentDistributor(cartData[0].distributor_id);
                setCurrentDistributorName(cartData[0].distributor_name || cartData[0].distributor || '');
            } else {
                setCurrentDistributor(null);
                setCurrentDistributorName('');
            }
            
            // Calculate totals
            const subtotal = cartData.reduce((sum, item) => {
                const price = item.price || item.price_snapshot || 0;
                return sum + (Number(price) * Number(item.quantity));
            }, 0);
            const gst = subtotal * 0.12;
            const total = subtotal + gst;
            setCartSubtotal(Number(subtotal.toFixed(2)));
            setCartGST(Number(gst.toFixed(2)));
            setCartTotal(Number(total.toFixed(2)));
        } catch (err) {
            console.error("Cart fetch error:", err);
        }
    }, []);

    const addToCart = async (medicineId, quantity = 1, distributorId = null, distributorName = '') => {
        try {
            // Check if adding from different distributor
            if (currentDistributor && distributorId && currentDistributor !== distributorId) {
                setPendingItem({ medicineId, quantity, distributorId, distributorName });
                setShowDistributorModal(true);
                return;
            }
            
            // Get token from localStorage
            const token = localStorage.getItem('token');
            
            const res = await API.post('/buyer/cart/add', 
                { product_id: medicineId, quantity },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            if (res.data.success) {
                toast.success(res.data.message || "Added to cart!");
                fetchCart();
            }
        } catch (err) {
            console.error("Add to cart error:", err);
            
            if (err.response?.data?.error?.includes('different distributor')) {
                setPendingItem({ medicineId, quantity, distributorId, distributorName });
                setShowDistributorModal(true);
            } else {
                toast.error(err.response?.data?.error || "Error adding to cart");
            }
        }
    };

    // Simple handleClearCartAndAdd - just clear cart then add new item
    const handleClearCartAndAdd = async () => {
        try {
            // First clear the cart in backend
            await clearCart();
            
            // Immediately after, add the new product
            if (pendingItem) {
                const { medicineId, quantity, distributorId, distributorName } = pendingItem;
                
                // Reset distributor to allow new item
                setCurrentDistributor(null);
                setCurrentDistributorName('');
                setShowDistributorModal(false);
                setPendingItem(null);
                
                // Add the new item
                await addToCart(medicineId, quantity, distributorId, distributorName);
            }
        } catch (error) {
            toast.error("Failed to clear and update cart");
            console.error(error);
        }
    };

    const handleCancelAdd = () => {
        setShowDistributorModal(false);
        setPendingItem(null);
    };

    const removeFromCart = async (itemId) => {
        try {
            const res = await API.delete(`/buyer/cart/remove/${itemId}`);
            if (res.data.success) {
                toast.success("Item removed from cart");
                fetchCart();
            }
        } catch (err) {
            toast.error("Failed to remove item");
            console.error("Remove from cart error:", err);
        }
    };

    const updateQuantity = async (itemId, quantity) => {
        try {
            setLoading(true);
            await API.put('/buyer/cart/update', { item_id: itemId, quantity });
            fetchCart();
        } catch (err) {
            console.error("Update quantity error:", err);
        } finally {
            setLoading(false);
        }
    };

    // Simple clearCart - reset state and backend
    const clearCart = async () => {
        try {
            await API.delete('/buyer/cart/clear');
            // Reset all cart states
            setCart([]);
            setCartTotal(0);
            setCartSubtotal(0);
            setCartGST(0);
            setCurrentDistributor(null);
            setCurrentDistributorName('');
            localStorage.removeItem('cart');
        } catch (error) {
            console.error("Clear cart error:", error);
            // Still reset local state on error to be safe
            setCart([]);
            setCurrentDistributor(null);
        }
    };

    useEffect(() => { 
        fetchCart(); 
    }, [fetchCart]);

    return (
        <CartContext.Provider value={{ 
            cart, 
            cartCount,
            addToCart, 
            removeFromCart,
            updateQuantity,
            fetchCart, 
            getCartTotal: () => cartTotal,
            cartTotal,
            cartSubtotal,
            cartGST,
            clearCart,
            loading,
            showDistributorModal,
            currentDistributorName,
            pendingItem,
            handleClearCartAndAdd,
            handleCancelAdd
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);


import { motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';

const MedicineCard = ({ medicine }) => {
    const { addToCart } = useCart();
    const isOutOfStock = medicine.stock_quantity <= 0;

    return (
        <motion.div 
            whileHover={{ y: -5, shadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }}
            className="bg-white border border-gray-100 rounded-xl p-4 transition-all duration-300"
        >
            <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-gray-800 text-lg">{medicine.name}</h3>
                <span className={`text-xs px-2 py-1 rounded-full ${isOutOfStock ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {isOutOfStock ? 'Out of Stock' : 'In Stock'}
                </span>
            </div>
            <p className="text-sm text-gray-500 mb-4">{medicine.brand}</p>
            
            <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div className="text-gray-400">Price: <span className="text-gray-900 font-semibold">₹{medicine.price}</span></div>
                <div className="text-gray-400">Expiry: <span className="text-gray-900">{medicine.expiry_date}</span></div>
            </div>

            <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => addToCart(medicine.id)}
                disabled={isOutOfStock}
                className={`w-full py-2 rounded-lg font-medium transition-colors ${
                    isOutOfStock 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-[#016B61] text-white hover:bg-opacity-90'
                }`}
            >
                {isOutOfStock ? 'Unavailable' : 'Add to Cart'}
            </motion.button>
        </motion.div>
    );
};

export default MedicineCard;
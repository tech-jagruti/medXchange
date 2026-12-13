
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// --- Routes Import ---
const authRoutes = require('./routes/authRoutes');
const distributorRoutes = require('./routes/distributorRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const reportRoutes = require('./routes/distributor.reportRoutes');
const marketplaceRoutes = require('./routes/buyer/marketplaceRoutes');
const cartRoutes = require('./routes/buyer/cartRoutes');
const paymentRoutes = require('./routes/buyer/paymentRoutes');
const buyerOrderRoutes = require('./routes/buyer/orderRoutes');
const searchRoutes = require('./routes/buyer/searchRoutes');
const adminRoutes = require('./routes/admin/adminRoutes');
const distributorOrderRoutes = require('./routes/distributor/distributorOrderRoutes');
const distConnectionRoutes = require('./routes/distributor/connectionRoutes');
const buyerConnectionRoutes = require('./routes/buyer/connectionRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// --- CORS Configuration ---
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'https://med-xchange.vercel.app'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'Cache-Control',
        'Pragma'
    ]
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Static Uploads Configuration ---
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Route Registration ---
if (typeof authRoutes === 'function') app.use('/api/auth', authRoutes);
if (typeof reportRoutes === 'function') app.use('/api/distributor/reports', reportRoutes);
if (typeof medicineRoutes === 'function') app.use('/api/distributor/medicines', medicineRoutes);
if (typeof distributorRoutes === 'function') app.use('/api/distributor', distributorRoutes);
if (typeof buyerOrderRoutes === 'function') app.use('/api/buyer/orders', buyerOrderRoutes);
if (typeof marketplaceRoutes === 'function') app.use('/api/buyer', marketplaceRoutes);
if (typeof cartRoutes === 'function') app.use('/api/buyer/cart', cartRoutes);
if (typeof paymentRoutes === 'function') app.use('/api/payments', paymentRoutes);
if (typeof searchRoutes === 'function') app.use('/api/buyer', searchRoutes);
if (typeof adminRoutes === 'function') app.use('/api/admin', adminRoutes);

app.use('/api/distributor/connections', distConnectionRoutes);
app.use('/api/buyer/connections', buyerConnectionRoutes);

// --- Health Check ---
app.get('/', (req, res) => {
    res.send('MedXchange API Running 🚀');
});

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📁 Uploads served from: ${path.join(__dirname, 'uploads')}`);
});

const express = require('express');
const router = express.Router();
const medicineController = require('../controllers/distributors/medicineController');
const { verifyToken, isAdminOrDistributor, isDistributor } = require('../middleware/auth');
const { checkResourceOwner } = require('../middleware/rbac');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Configure storage for medicine images — use ABSOLUTE path to avoid CWD issues
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'medicines');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Ensure directory exists
        if (!fs.existsSync(UPLOAD_DIR)) {
            fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        }
        cb(null, UPLOAD_DIR);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
        const allowedCsvTypes = /csv/;
        const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
        if (allowedImageTypes.test(ext) || allowedCsvTypes.test(ext)) {
            return cb(null, true);
        }
        cb(new Error('Only image files and CSV are allowed'));
    },
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// ============================================================
// ⚠️  CRITICAL: bulk-upload MUST be before parameterized /:id
//     routes - otherwise Express matches 'bulk-upload' as an :id
// ============================================================

// Bulk Upload CSV (MUST be BEFORE /:id routes)
router.post('/bulk-upload', verifyToken, isDistributor, upload.single('file'), medicineController.bulkUploadMedicines);

// Add Single Medicine
router.post('/', verifyToken, isAdminOrDistributor, upload.single('image'), medicineController.addMedicine);

// Get All Medicines
router.get('/', verifyToken, isAdminOrDistributor, medicineController.getAllMedicines);

// Get Single Medicine — parameterized routes MUST come AFTER static routes
router.get('/:id',
    verifyToken,
    isAdminOrDistributor,
    checkResourceOwner('medicines'),
    medicineController.getSingleMedicine
);

// Update Medicine Details
router.put('/:id',
    verifyToken,
    isAdminOrDistributor,
    checkResourceOwner('medicines'),
    upload.single('image'),
    medicineController.updateMedicine
);

// Update Threshold
router.put('/:id/threshold',
    verifyToken,
    isAdminOrDistributor,
    checkResourceOwner('medicines'),
    medicineController.updateThreshold
);

// Delete Medicine
router.delete('/:id',
    verifyToken,
    isAdminOrDistributor,
    checkResourceOwner('medicines'),
    medicineController.deleteMedicine
);

module.exports = router;
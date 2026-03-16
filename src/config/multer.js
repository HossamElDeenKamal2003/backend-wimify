// config/multer.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// التأكد من وجود المجلدات
const ensureDirExists = (dir) => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
};

// تخزين اللوجو
const logoStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'uploads/sellers/logos';
        ensureDirExists(dir);
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `logo-${uniqueSuffix}${ext}`);
    }
});

// تخزين المستندات
const documentStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'uploads/sellers/documents';
        ensureDirExists(dir);
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        // تحديد نوع المستند
        const docType = file.fieldname === 'commercialRegister' ? 'cr' : 
                       file.fieldname === 'taxCard' ? 'tax' : 'nid';
        cb(null, `${docType}-${uniqueSuffix}${ext}`);
    }
});

// فلتر الملفات
const fileFilter = (req, file, cb) => {
    const allowedImages = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const allowedDocs = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    
    if (file.fieldname === 'storeLogo' || file.fieldname === 'storeBanner') {
        if (allowedImages.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('صور فقط مسموح بها للوجو'), false);
        }
    } else {
        if (allowedDocs.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('صور أو PDF فقط مسموح بها للمستندات'), false);
        }
    }
};

// Middleware لرفع ملفات التاجر
// config/multer.js
const uploadSellerFiles = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            const dir = 'uploads/sellers/documents';
            ensureDirExists(dir);
            cb(null, dir);
        },
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            const ext = path.extname(file.originalname);
            cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        }
    }),
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 10
    }
}).fields([
    { name: 'imageOfIban', maxCount: 1 },
    { name: 'commercialRegisterImage', maxCount: 1 },
    { name: 'taxCertificateImage', maxCount: 1 },
    { name: 'taxRegistrationImage', maxCount: 1 },
    { name: 'documentingeCommerceImage', maxCount: 1 },
    { name: 'storeLogo', maxCount: 1 },
    { name: 'storeBanner', maxCount: 1 }
]);

// دالة لمسح الملفات القديمة
const deleteFile = (filePath) => {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return true;
        }
    } catch (error) {
        console.error('Error deleting file:', error);
    }
    return false;
};

module.exports = {
    uploadSellerFiles,
    deleteFile
};
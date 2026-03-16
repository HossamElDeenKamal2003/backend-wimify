// routes/e-commerce/trader.js
const express = require('express');
const router = express.Router();
const {
    createTrader,
    verifyTraderOTP,
    resendTraderOTP,
    verifyTrader,
    loginTrader,
    getTraderProfile,
    updateTrader,
    uploadDocuments,
    verifyTraderDocuments
} = require('../../../../domain/interface/controllers/e-commerce/traders');
const authenticateToken = require('../../../../middlewares/decodeToken');
const { uploadSellerFiles } = require('../../../../config/multer');
const cache = require('../../../../util/cache');
// 🟢 Routes عامة (لا تحتاج توكن)
router.post('/register', uploadSellerFiles, createTrader);
router.post('/verify-otp', verifyTraderOTP);
router.post('/resend-otp', resendTraderOTP);
router.post('/login', loginTrader);

// 🟢 Routes محمية (تحتاج توكن)
router.get('/profile', authenticateToken, getTraderProfile);
router.put('/profile', authenticateToken, uploadSellerFiles, updateTrader);
router.post('/documents', authenticateToken, uploadSellerFiles, uploadDocuments);

// 🟢 Routes للأدمن (تحتاج صلاحيات إضافية)
router.put('/verify/:traderId', authenticateToken, verifyTrader); // تفعيل التاجر
router.put('/verify-documents/:traderId', authenticateToken, verifyTraderDocuments); // التحقق من المستندات

module.exports = router;
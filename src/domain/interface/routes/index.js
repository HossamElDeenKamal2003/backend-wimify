// index.js
const express = require('express');
const userRouter = require('./e-commerce/users'); // استيراد router users.js
const router = express.Router();

router.use('/e-commerce', userRouter); // ✅ userRouter هنا هو router function

module.exports = router; 